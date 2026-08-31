/**
 * Gmail Indexer & Real-Time Natural Language Search Engine
 * - Indexes entire mailbox into local IndexedDB cache with progressive sync
 * - Translates natural language queries into optimized Gmail API query filters
 * - Direct Live Mailbox Search across all folders, labels, and years
 * - High-precision multi-factor relevance scoring (Exact phrase, Subject, Sender, Attachment, Token Coverage)
 * - Safe Base64/MIME parsing and attachment binary downloading
 */

import { SearchResultItem } from '../types';
import { gmailStorage } from './GmailStorage';

export interface EmailAttachment {
  id: string;
  filename: string;
  mimeType: string;
  size?: string;
  sizeBytes?: number;
  downloadUrl?: string;
}

export interface IndexedEmail {
  id: string;
  threadId: string;
  sender: string;
  senderName: string;
  senderEmail: string;
  recipients: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  date: string;
  timestamp: number;
  labels: string[];
  snippet: string;
  plainTextBody: string;
  htmlBody?: string;
  attachments: EmailAttachment[];
  hasAttachments: boolean;
  bookingRef?: string;
  price?: string;
  searchableText: string;
}

export interface GmailSyncProgress {
  discovered: number;
  indexed: number;
  phase: 'discovering' | 'fetching' | 'indexing' | 'completed' | 'failed';
  currentBatch?: number;
  totalBatches?: number;
}

export interface GmailSyncResult {
  itemsCount: number;
  summaryText: string;
  counters: {
    emails: number;
    pdfs: number;
    attachments: number;
  };
  lastSyncedTimestamp: string;
}

const STORAGE_KEY_EMAILS_BACKUP = 'REMEMBER_GMAIL_INDEXED_EMAILS_BACKUP';
const STORAGE_KEY_COUNT = 'REMEMBER_GMAIL_ITEMS_COUNT_V2';
const STORAGE_KEY_LAST_SYNC = 'REMEMBER_GMAIL_LAST_SYNC_V2';

// Conversational and stop words that shouldn't pollute search relevance
const STOP_WORDS = new Set([
  'email', 'emails', 'mail', 'mails', 'message', 'messages',
  'show', 'find', 'search', 'get', 'look', 'give', 'fetch', 'tell', 'display',
  'about', 'regarding', 'concerning', 'related', 'for', 'with', 'from',
  'the', 'a', 'an', 'is', 'in', 'to', 'of', 'and', 'or', 'on', 'at', 'by',
  'my', 'your', 'our', 'me', 'us', 'all', 'any', 'some',
  'recent', 'latest', 'old', 'new', 'please', 'thanks', 'sent', 'received'
]);

export class GmailIndexer {
  private static instance: GmailIndexer;
  private indexedEmails: IndexedEmail[] = [];
  private isSyncing = false;
  private lastSyncTime = 'Not Synced';
  private itemsCount = 0;

  private constructor() {
    this.hydrateFromStorage();
  }

  public static getInstance(): GmailIndexer {
    if (!GmailIndexer.instance) {
      GmailIndexer.instance = new GmailIndexer();
    }
    return GmailIndexer.instance;
  }

  private async hydrateFromStorage(): Promise<void> {
    try {
      const count = localStorage.getItem(STORAGE_KEY_COUNT);
      if (count) {
        this.itemsCount = parseInt(count, 10) || 0;
      }
      const lastSync = localStorage.getItem(STORAGE_KEY_LAST_SYNC);
      if (lastSync) {
        this.lastSyncTime = lastSync;
      }

      // Load from IndexedDB
      const loaded = await gmailStorage.loadAllEmails();
      if (loaded && loaded.length > 0) {
        this.indexedEmails = loaded;
        this.itemsCount = loaded.length;
      } else {
        // Fallback to localStorage backup if any
        const backup = localStorage.getItem(STORAGE_KEY_EMAILS_BACKUP);
        if (backup) {
          this.indexedEmails = JSON.parse(backup);
          this.itemsCount = this.indexedEmails.length;
        }
      }
    } catch (e) {
      console.warn('Failed to hydrate Gmail index:', e);
    }
  }

  public async persistStorage(): Promise<void> {
    try {
      localStorage.setItem(STORAGE_KEY_COUNT, this.itemsCount.toString());
      localStorage.setItem(STORAGE_KEY_LAST_SYNC, this.lastSyncTime);

      // Store in IndexedDB
      await gmailStorage.saveEmails(this.indexedEmails);

      // Lightweight backup of top 100 in LocalStorage
      try {
        const lightweight = this.indexedEmails.slice(0, 100).map((em) => ({
          ...em,
          htmlBody: undefined,
          plainTextBody: em.plainTextBody.slice(0, 300),
        }));
        localStorage.setItem(STORAGE_KEY_EMAILS_BACKUP, JSON.stringify(lightweight));
      } catch (_) {
        // Ignore backup quota errors
      }
    } catch (e) {
      console.warn('Failed to persist Gmail index:', e);
    }
  }

  public getIndexedEmails(): IndexedEmail[] {
    return this.indexedEmails;
  }

  public getItemsCount(): number {
    return this.itemsCount;
  }

  public getLastSync(): string {
    return this.lastSyncTime;
  }

  public isCurrentlySyncing(): boolean {
    return this.isSyncing;
  }

  /**
   * Helper to decode Base64Url string from Gmail API
   */
  private decodeBase64Url(data: string): string {
    try {
      const base64 = data.replace(/-/g, '+').replace(/_/g, '/');
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return new TextDecoder('utf-8').decode(bytes);
    } catch (e) {
      return '';
    }
  }

  /**
   * Recursively traverses MIME parts to extract plain text, HTML, and attachment metadata
   */
  private extractMessagePayload(payload: any): {
    plainText: string;
    html: string;
    attachments: EmailAttachment[];
  } {
    let plainText = '';
    let html = '';
    const attachments: EmailAttachment[] = [];

    const traverse = (part: any) => {
      if (!part) return;

      // Detect attachments
      if (part.filename && part.filename.trim() !== '') {
        const sizeBytes = part.body?.size || 0;
        const sizeStr = sizeBytes > 0 ? `${(sizeBytes / 1024).toFixed(1)} KB` : undefined;
        attachments.push({
          id: part.body?.attachmentId || part.partId || `${part.filename}-${Math.random().toString(36).slice(2)}`,
          filename: part.filename,
          mimeType: part.mimeType || 'application/octet-stream',
          sizeBytes,
          size: sizeStr,
        });
      }

      // Detect bodies
      if (part.mimeType === 'text/plain' && part.body?.data) {
        plainText += this.decodeBase64Url(part.body.data) + '\n';
      } else if (part.mimeType === 'text/html' && part.body?.data) {
        html += this.decodeBase64Url(part.body.data) + '\n';
      }

      if (part.parts && Array.isArray(part.parts)) {
        part.parts.forEach(traverse);
      }
    };

    if (payload) {
      traverse(payload);
    }

    if (!plainText && html) {
      plainText = html
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/\s+/g, ' ')
        .trim();
    }

    return {
      plainText: plainText.trim(),
      html: html.trim(),
      attachments,
    };
  }

  /**
   * Extracts booking references, flight numbers, or amounts from text
   */
  private extractEntityMetadata(subject: string, body: string): { bookingRef?: string; price?: string } {
    const text = `${subject} ${body}`;
    let bookingRef: string | undefined;
    let price: string | undefined;

    // Detect Booking Ref / PNR / Order Number
    const bookingMatch = text.match(/(?:Booking Ref|PNR|Order ID|Confirmation #|Order #|Reference)[\s:–-]+([A-Z0-9]{5,12})/i);
    if (bookingMatch) {
      bookingRef = bookingMatch[1].toUpperCase();
    }

    // Detect Price / Currency
    const priceMatch = text.match(/(?:₹|\$|USD|INR|EUR|€|GBP|£)\s?([\d,]+(?:\.\d{2})?)/i);
    if (priceMatch) {
      price = priceMatch[0];
    }

    return { bookingRef, price };
  }

  /**
   * Fetches full Gmail message details by message ID
   */
  public async fetchMessageDetails(token: string, messageId: string): Promise<IndexedEmail | null> {
    try {
      const response = await fetch(
        `https://www.googleapis.com/gmail/v1/users/me/messages/${messageId}?format=full`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('TOKEN_EXPIRED');
        }
        return null;
      }

      const msg = await response.json();
      const headers: Record<string, string> = {};

      if (msg.payload?.headers && Array.isArray(msg.payload.headers)) {
        msg.payload.headers.forEach((h: { name: string; value: string }) => {
          headers[h.name.toLowerCase()] = h.value;
        });
      }

      const fromRaw = headers['from'] || 'Unknown Sender';
      const toRaw = headers['to'] || '';
      const ccRaw = headers['cc'] || '';
      const bccRaw = headers['bcc'] || '';
      const subject = headers['subject'] || '(No Subject)';
      const dateHeader = headers['date'] || '';

      // Parse sender name & email
      let senderName = fromRaw;
      let senderEmail = fromRaw;
      const emailMatch = fromRaw.match(/(.*?)<([^>]+)>/);
      if (emailMatch) {
        senderName = emailMatch[1].replace(/["']/g, '').trim() || emailMatch[2].split('@')[0];
        senderEmail = emailMatch[2].trim();
      } else if (fromRaw.includes('@')) {
        senderName = fromRaw.split('@')[0];
        senderEmail = fromRaw;
      }

      const recipients = toRaw.split(',').map((s) => s.trim()).filter(Boolean);
      const cc = ccRaw ? ccRaw.split(',').map((s) => s.trim()).filter(Boolean) : undefined;
      const bcc = bccRaw ? bccRaw.split(',').map((s) => s.trim()).filter(Boolean) : undefined;

      const timestampNum = msg.internalDate ? parseInt(msg.internalDate, 10) : dateHeader ? new Date(dateHeader).getTime() : Date.now();
      const formattedDate = new Date(timestampNum).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });

      const { plainText, html, attachments } = this.extractMessagePayload(msg.payload);
      const { bookingRef, price } = this.extractEntityMetadata(subject, plainText || msg.snippet || '');

      const labels = msg.labelIds || [];
      const searchableText = `${subject} ${senderName} ${senderEmail} ${recipients.join(' ')} ${labels.join(' ')} ${attachments.map((a) => a.filename).join(' ')} ${plainText || msg.snippet || ''}`.toLowerCase();

      return {
        id: msg.id,
        threadId: msg.threadId || msg.id,
        sender: fromRaw,
        senderName,
        senderEmail,
        recipients,
        cc,
        bcc,
        subject,
        date: formattedDate,
        timestamp: timestampNum,
        labels,
        snippet: msg.snippet || plainText.slice(0, 160) || '',
        plainTextBody: plainText || msg.snippet || '',
        htmlBody: html || undefined,
        attachments,
        hasAttachments: attachments.length > 0,
        bookingRef,
        price,
        searchableText,
      };
    } catch (e: any) {
      if (e.message === 'TOKEN_EXPIRED') throw e;
      console.warn(`Error fetching message ${messageId}:`, e);
      return null;
    }
  }

  /**
   * Main synchronization routine: Fetches messages via pagination across all mailbox sections,
   * performs incremental update, parses attachments, and updates search index.
   */
  public async sync(
    token: string,
    options?: {
      onProgress?: (progress: GmailSyncProgress) => void;
      maxMessages?: number;
    }
  ): Promise<GmailSyncResult> {
    if (!token) {
      throw new Error('No Gmail access token available for synchronization.');
    }

    if (this.isSyncing) {
      return {
        itemsCount: this.itemsCount,
        summaryText: `${this.itemsCount} emails indexed (Sync in progress...)`,
        counters: { emails: this.itemsCount, pdfs: 0, attachments: 0 },
        lastSyncedTimestamp: this.lastSyncTime,
      };
    }

    this.isSyncing = true;
    const maxMessages = options?.maxMessages || 1200;

    try {
      // Step 1: Discover message list across the whole mailbox
      if (options?.onProgress) {
        options.onProgress({ discovered: 0, indexed: 0, phase: 'discovering' });
      }

      let allMessageIds: string[] = [];
      let pageToken: string | undefined = undefined;
      const targetDiscovered = maxMessages;

      do {
        const listUrl = `https://www.googleapis.com/gmail/v1/users/me/messages?maxResults=100${
          pageToken ? `&pageToken=${pageToken}` : ''
        }`;

        const listRes = await fetch(listUrl, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!listRes.ok) {
          if (listRes.status === 401) throw new Error('TOKEN_EXPIRED');
          break;
        }

        const listData = await listRes.json();
        if (listData.messages && Array.isArray(listData.messages)) {
          const ids = listData.messages.map((m: { id: string }) => m.id);
          allMessageIds = allMessageIds.concat(ids);
        }

        pageToken = listData.nextPageToken;

        if (options?.onProgress) {
          options.onProgress({
            discovered: allMessageIds.length,
            indexed: this.indexedEmails.length,
            phase: 'discovering',
          });
        }
      } while (pageToken && allMessageIds.length < targetDiscovered);

      const discoveredCount = allMessageIds.length;

      // Step 2: Incremental synchronization - identify new messages not in cache
      const existingIdMap = new Map<string, IndexedEmail>();
      this.indexedEmails.forEach((em) => existingIdMap.set(em.id, em));

      const newIdsToFetch = allMessageIds.filter((id) => !existingIdMap.has(id));
      const newlyFetchedEmails: IndexedEmail[] = [];

      // Concurrently fetch message details in batches of 12
      const BATCH_SIZE = 12;
      for (let i = 0; i < newIdsToFetch.length; i += BATCH_SIZE) {
        const batch = newIdsToFetch.slice(i, i + BATCH_SIZE);
        const results = await Promise.all(
          batch.map((id) => this.fetchMessageDetails(token, id))
        );

        results.forEach((email) => {
          if (email) {
            newlyFetchedEmails.push(email);
            existingIdMap.set(email.id, email);
          }
        });

        if (options?.onProgress) {
          options.onProgress({
            discovered: discoveredCount,
            indexed: existingIdMap.size,
            phase: 'fetching',
            currentBatch: Math.floor(i / BATCH_SIZE) + 1,
            totalBatches: Math.ceil(newIdsToFetch.length / BATCH_SIZE),
          });
        }
      }

      // Step 3: Rebuild sorted email index list
      this.indexedEmails = Array.from(existingIdMap.values()).sort(
        (a, b) => b.timestamp - a.timestamp
      );
      this.itemsCount = this.indexedEmails.length;
      this.lastSyncTime = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      await this.persistStorage();

      let pdfCount = 0;
      let totalAttachments = 0;
      this.indexedEmails.forEach((em) => {
        em.attachments.forEach((att) => {
          totalAttachments++;
          if (att.mimeType.includes('pdf') || att.filename.toLowerCase().endsWith('.pdf')) {
            pdfCount++;
          }
        });
      });

      if (options?.onProgress) {
        options.onProgress({
          discovered: discoveredCount,
          indexed: this.itemsCount,
          phase: 'completed',
        });
      }

      const summaryText = `${this.itemsCount.toLocaleString()} emails indexed (${pdfCount} PDFs, ${totalAttachments} attachments)`;

      return {
        itemsCount: this.itemsCount,
        summaryText,
        counters: {
          emails: this.itemsCount,
          pdfs: pdfCount,
          attachments: totalAttachments,
        },
        lastSyncedTimestamp: this.lastSyncTime,
      };
    } catch (error: any) {
      console.error('GmailIndexer sync error:', error);
      if (options?.onProgress) {
        options.onProgress({
          discovered: this.indexedEmails.length,
          indexed: this.indexedEmails.length,
          phase: 'failed',
        });
      }
      throw error;
    } finally {
      this.isSyncing = false;
    }
  }

  /**
   * Parses natural language query into clean substantive search tokens
   * and structured search parameters.
   */
  public parseNaturalQuery(query: string): {
    rawQuery: string;
    substantiveTokens: string[];
    senderFilter?: string;
    hasAttachmentFilter: boolean;
    pdfOnly: boolean;
    gmailApiQuery: string;
  } {
    const rawQuery = query.trim();
    const lower = rawQuery.toLowerCase();

    // 1. Extract sender intent (e.g. "from rahul", "from:amazon", "sent by google")
    let senderFilter: string | undefined;
    const fromMatch = lower.match(/(?:from:|from\s+|sent\s+by\s+)([a-zA-Z0-9._@-]+)/i);
    if (fromMatch) {
      senderFilter = fromMatch[1].trim();
    }

    // 2. Extract attachment intent
    const hasAttachmentFilter =
      lower.includes('attachment') ||
      lower.includes('attachments') ||
      lower.includes('pdf') ||
      lower.includes('invoice') ||
      lower.includes('receipt') ||
      lower.includes('doc') ||
      lower.includes('ticket');

    const pdfOnly = lower.includes('pdf');

    // 3. Extract substantive keywords (removing stop words and sender prefix)
    const allWords = lower
      .replace(/["'’]/g, ' ')
      .replace(/[^\w\s@.-]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 1);

    const substantiveTokens = allWords.filter((word) => {
      if (STOP_WORDS.has(word)) return false;
      if (senderFilter && word.toLowerCase() === senderFilter.toLowerCase()) return false;
      return true;
    });

    // 4. Construct high-precision Gmail API query string
    const queryParts: string[] = [];

    if (senderFilter) {
      queryParts.push(`from:(${senderFilter})`);
    }

    if (pdfOnly) {
      queryParts.push('has:attachment filename:pdf');
    } else if (hasAttachmentFilter && substantiveTokens.length === 0) {
      queryParts.push('has:attachment');
    }

    if (substantiveTokens.length > 0) {
      // Use substantive tokens for Gmail query
      queryParts.push(substantiveTokens.join(' '));
    }

    const gmailApiQuery = queryParts.length > 0 ? queryParts.join(' ') : rawQuery;

    return {
      rawQuery,
      substantiveTokens,
      senderFilter,
      hasAttachmentFilter,
      pdfOnly,
      gmailApiQuery,
    };
  }

  /**
   * High-Precision Natural Language Semantic & Structured Search over indexed emails
   */
  public search(query: string): SearchResultItem[] {
    if (!query || query.trim() === '' || this.indexedEmails.length === 0) {
      return [];
    }

    const parsed = this.parseNaturalQuery(query);
    const { rawQuery, substantiveTokens, senderFilter, hasAttachmentFilter, pdfOnly } = parsed;
    const lowerRaw = rawQuery.toLowerCase();

    // If query was purely generic (e.g. "show emails" with no specific tokens or filters)
    if (substantiveTokens.length === 0 && !senderFilter && !hasAttachmentFilter) {
      return this.indexedEmails.slice(0, 30).map((email) => this.toSearchResultItem(email, 50));
    }

    // Score each indexed email
    const scoredList: { email: IndexedEmail; score: number }[] = [];

    for (const email of this.indexedEmails) {
      let score = 0;
      let matchedTokenCount = 0;

      const lowerSubject = email.subject.toLowerCase();
      const lowerSender = `${email.senderName} ${email.senderEmail} ${email.sender}`.toLowerCase();
      const lowerSnippet = email.snippet.toLowerCase();
      const lowerBody = email.plainTextBody.toLowerCase();
      const lowerRecipients = email.recipients.join(' ').toLowerCase();

      // 1. Exact Full Phrase Match (Massive weight)
      if (lowerRaw.length > 3) {
        if (lowerSubject.includes(lowerRaw)) score += 180;
        else if (lowerSender.includes(lowerRaw)) score += 140;
        else if (email.attachments.some((a) => a.filename.toLowerCase().includes(lowerRaw))) score += 130;
        else if (lowerSnippet.includes(lowerRaw)) score += 90;
        else if (lowerBody.includes(lowerRaw)) score += 60;
      }

      // 2. Sender intent matching
      if (senderFilter) {
        if (lowerSender.includes(senderFilter.toLowerCase())) {
          score += 100;
        } else if (lowerSubject.includes(senderFilter.toLowerCase())) {
          score += 40;
        } else {
          // If query explicitly specified "from X" and this email is not from X, penalize heavily
          score -= 60;
        }
      }

      // 3. Attachment intent matching
      if (hasAttachmentFilter) {
        if (email.hasAttachments) {
          score += 40;
          if (pdfOnly && email.attachments.some((a) => a.mimeType.includes('pdf') || a.filename.toLowerCase().endsWith('.pdf'))) {
            score += 50;
          }
        } else if (substantiveTokens.length === 0) {
          // If user specifically asked for attachments and email has none
          continue;
        }
      }

      // 4. Substantive Token Multi-Field Matching
      substantiveTokens.forEach((token) => {
        let tokenMatched = false;

        // Subject match (Highest importance)
        if (lowerSubject.includes(token)) {
          score += 65;
          tokenMatched = true;
        }

        // Sender match
        if (lowerSender.includes(token)) {
          score += 45;
          tokenMatched = true;
        }

        // Attachment filename match
        if (email.attachments.some((a) => a.filename.toLowerCase().includes(token))) {
          score += 50;
          tokenMatched = true;
        }

        // Entity match (Booking ref, order number, price)
        if (email.bookingRef?.toLowerCase().includes(token)) {
          score += 55;
          tokenMatched = true;
        }
        if (email.price?.toLowerCase().includes(token)) {
          score += 40;
        }

        // Snippet / Body match
        if (lowerSnippet.includes(token)) {
          score += 25;
          tokenMatched = true;
        } else if (lowerBody.includes(token)) {
          score += 15;
          tokenMatched = true;
        }

        // Recipient match
        if (lowerRecipients.includes(token)) {
          score += 15;
          tokenMatched = true;
        }

        if (tokenMatched) {
          matchedTokenCount++;
        }
      });

      // Token coverage constraint:
      // If user typed 2+ substantive tokens, require matching at least 50% of the keywords
      if (substantiveTokens.length >= 2) {
        const coverageRatio = matchedTokenCount / substantiveTokens.length;
        if (coverageRatio === 1) {
          score += 50; // Bonus for 100% keyword match
        } else if (coverageRatio < 0.4 && !senderFilter) {
          // If matches less than half of substantive tokens, eliminate false positives
          score = 0;
        }
      } else if (substantiveTokens.length === 1 && matchedTokenCount === 0 && !senderFilter) {
        score = 0;
      }

      // Strict minimum score threshold (eliminates unrelated emails)
      if (score >= 35) {
        scoredList.push({ email, score });
      }
    }

    // Sort strictly by relevance score descending, using timestamp as secondary tiebreaker
    scoredList.sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return b.email.timestamp - a.email.timestamp;
    });

    return scoredList.slice(0, 50).map(({ email, score }) => this.toSearchResultItem(email, score));
  }

  /**
   * Searches the entire Gmail mailbox via the live Gmail API (all folders, all years, all labels)
   * and dynamically fetches, parses, and indexes any new matching messages.
   */
  public async searchLiveMailbox(token: string, query: string): Promise<SearchResultItem[]> {
    if (!token || !query || query.trim() === '') return [];

    try {
      const parsed = this.parseNaturalQuery(query);
      const qParam = encodeURIComponent(parsed.gmailApiQuery);

      // Query entire mailbox with optimized query string across all labels/folders
      const url = `https://www.googleapis.com/gmail/v1/users/me/messages?q=${qParam}&maxResults=40`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        if (res.status === 401) throw new Error('TOKEN_EXPIRED');
        return [];
      }

      const data = await res.json();
      if (!data.messages || !Array.isArray(data.messages) || data.messages.length === 0) {
        return [];
      }

      // Check which matching messages are already in local index
      const existingIdMap = new Map<string, IndexedEmail>();
      this.indexedEmails.forEach((em) => existingIdMap.set(em.id, em));

      const missingIds = data.messages
        .map((m: any) => m.id)
        .filter((id: string) => !existingIdMap.has(id));

      if (missingIds.length > 0) {
        // Concurrently fetch message details for missing matches (up to 25 items)
        const fetched = await Promise.all(
          missingIds.slice(0, 25).map((id: string) => this.fetchMessageDetails(token, id))
        );

        let addedCount = 0;
        fetched.forEach((item) => {
          if (item && !existingIdMap.has(item.id)) {
            this.indexedEmails.unshift(item);
            existingIdMap.set(item.id, item);
            addedCount++;
          }
        });

        if (addedCount > 0) {
          this.itemsCount = this.indexedEmails.length;
          await this.persistStorage();
        }
      }

      // Return high-precision ranked results
      return this.search(query);
    } catch (e: any) {
      console.warn('Gmail searchLiveMailbox error:', e);
      return [];
    }
  }

  /**
   * Converts an IndexedEmail to a standard SearchResultItem with tags and metadata
   */
  private toSearchResultItem(email: IndexedEmail, relevanceScore: number): SearchResultItem {
    const tags: string[] = ['Gmail', 'Email'];
    if (email.hasAttachments) {
      email.attachments.forEach((a) => tags.push(`📎 ${a.filename}`));
    }
    if (email.bookingRef) tags.push(`Ref: ${email.bookingRef}`);

    // Open in Gmail link: inbox / thread URL
    const gmailUrl = email.threadId
      ? `https://mail.google.com/mail/u/0/#inbox/${email.threadId}`
      : `https://mail.google.com/mail/u/0/#all/${email.id}`;

    return {
      id: `gmail-real-${email.id}`,
      title: email.subject || '(No Subject)',
      preview: email.snippet || email.plainTextBody.slice(0, 160) || 'Gmail email message',
      source: 'gmail',
      category: 'email',
      date: email.date,
      timestamp: email.timestamp,
      relevanceScore,
      metadata: {
        sender: email.sender,
        recipients: email.recipients,
        bookingRef: email.bookingRef,
        price: email.price,
        tags,
        contentFull: email.plainTextBody,
        url: gmailUrl,
        attachments: email.attachments,
        fileType: email.hasAttachments ? 'attachment' : 'email',
        fileSize: email.attachments[0]?.size,
      },
    };
  }

  /**
   * Fetches attachment binary from Gmail API safely
   */
  public async downloadAttachment(
    token: string,
    messageId: string,
    attachmentId: string,
    mimeType: string,
    filename: string
  ): Promise<void> {
    const url = `https://www.googleapis.com/gmail/v1/users/me/messages/${messageId}/attachments/${attachmentId}`;
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      throw new Error(`Failed to download attachment: status ${response.status}`);
    }

    const data = await response.json();
    if (!data.data) {
      throw new Error('Attachment payload is empty');
    }

    const base64 = data.data.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    const blob = new Blob([bytes], { type: mimeType || 'application/octet-stream' });
    const blobUrl = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = filename || 'attachment';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
  }

  /**
   * Clears all indexed Gmail data from memory, storage, and IndexedDB
   */
  public async clearIndex(): Promise<void> {
    this.indexedEmails = [];
    this.itemsCount = 0;
    this.lastSyncTime = 'Not Synced';
    localStorage.removeItem(STORAGE_KEY_EMAILS_BACKUP);
    localStorage.removeItem(STORAGE_KEY_COUNT);
    localStorage.removeItem(STORAGE_KEY_LAST_SYNC);
    await gmailStorage.clearAll();
  }
}

export const gmailIndexer = GmailIndexer.getInstance();
