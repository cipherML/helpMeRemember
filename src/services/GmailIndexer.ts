/**
 * GmailIndexer
 * 
 * Manages fetching, indexing, incremental synchronization, and natural language
 * semantic search for real Google Gmail emails using the official Gmail API (gmail.readonly).
 */

import { SearchResultItem } from '../types';

export interface EmailAttachment {
  id: string;
  filename: string;
  mimeType: string;
  size?: string;
  sizeBytes?: number;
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
  phase: 'discovering' | 'indexing' | 'completed' | 'failed';
  currentSubject?: string;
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

const STORAGE_KEY_EMAILS = 'REMEMBER_GMAIL_INDEXED_EMAILS_V1';
const STORAGE_KEY_COUNT = 'REMEMBER_GMAIL_ITEMS_COUNT_V1';
const STORAGE_KEY_LAST_SYNC = 'REMEMBER_GMAIL_LAST_SYNC_V1';
const STORAGE_KEY_LAST_TS = 'REMEMBER_GMAIL_LAST_SYNC_TS_V1';
const STORAGE_KEY_LAST_HISTORY_ID = 'REMEMBER_GMAIL_LAST_HISTORY_ID_V1';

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

  private hydrateFromStorage(): void {
    try {
      const cached = localStorage.getItem(STORAGE_KEY_EMAILS);
      if (cached) {
        this.indexedEmails = JSON.parse(cached);
        this.itemsCount = this.indexedEmails.length;
      }
      const count = localStorage.getItem(STORAGE_KEY_COUNT);
      if (count) {
        this.itemsCount = parseInt(count, 10) || this.indexedEmails.length;
      }
      const lastSync = localStorage.getItem(STORAGE_KEY_LAST_SYNC);
      if (lastSync) {
        this.lastSyncTime = lastSync;
      }
    } catch (e) {
      console.warn('Failed to hydrate Gmail index from storage:', e);
    }
  }

  public persistStorage(): void {
    try {
      // Keep up to 600 most recent indexed emails in storage to prevent quota errors
      const toSave = this.indexedEmails.slice(0, 600);
      localStorage.setItem(STORAGE_KEY_EMAILS, JSON.stringify(toSave));
      localStorage.setItem(STORAGE_KEY_COUNT, this.itemsCount.toString());
      localStorage.setItem(STORAGE_KEY_LAST_SYNC, this.lastSyncTime);
      localStorage.setItem(STORAGE_KEY_LAST_TS, Date.now().toString());
    } catch (e) {
      console.warn('Failed to persist Gmail index:', e);
      // Fallback: save lighter payload without full bodies
      try {
        const lightweight = this.indexedEmails.slice(0, 400).map((em) => ({
          ...em,
          htmlBody: undefined,
          plainTextBody: em.plainTextBody.slice(0, 500),
        }));
        localStorage.setItem(STORAGE_KEY_EMAILS, JSON.stringify(lightweight));
      } catch (err) {
        console.error('Failed to save lightweight Gmail index', err);
      }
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
  private async fetchMessageDetails(token: string, messageId: string): Promise<IndexedEmail | null> {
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
    if (this.isSyncing) {
      return {
        itemsCount: this.itemsCount,
        summaryText: `Synchronization currently in progress... (${this.itemsCount} indexed)`,
        counters: { emails: this.itemsCount, pdfs: 0, attachments: 0 },
        lastSyncedTimestamp: this.lastSyncTime,
      };
    }

    this.isSyncing = true;
    const maxMessages = options?.maxMessages || 600;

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
          if (listRes.status === 401) {
            throw new Error('TOKEN_EXPIRED');
          }
          throw new Error(`Gmail API returned status ${listRes.status}`);
        }

        const listData = await listRes.json();
        if (listData.messages && Array.isArray(listData.messages)) {
          const ids = listData.messages.map((m: any) => m.id);
          allMessageIds.push(...ids);

          if (options?.onProgress) {
            options.onProgress({
              discovered: allMessageIds.length,
              indexed: 0,
              phase: 'discovering',
            });
          }
        }

        pageToken = listData.nextPageToken;
      } while (pageToken && allMessageIds.length < targetDiscovered);

      const discoveredCount = allMessageIds.length;

      // Step 2: Incremental check - identify new messages not in existing index
      const existingIdMap = new Map<string, IndexedEmail>();
      this.indexedEmails.forEach((em) => existingIdMap.set(em.id, em));

      const newIdsToFetch = allMessageIds.filter((id) => !existingIdMap.has(id));
      const newlyFetchedEmails: IndexedEmail[] = [];

      // Concurrently fetch message details in batches of 10
      const BATCH_SIZE = 10;
      for (let i = 0; i < newIdsToFetch.length; i += BATCH_SIZE) {
        const batch = newIdsToFetch.slice(i, i + BATCH_SIZE);
        const results = await Promise.all(
          batch.map((id) => this.fetchMessageDetails(token, id))
        );

        results.forEach((item) => {
          if (item) newlyFetchedEmails.push(item);
        });

        if (options?.onProgress) {
          const currentIndexed = this.indexedEmails.length + newlyFetchedEmails.length;
          options.onProgress({
            discovered: discoveredCount,
            indexed: currentIndexed,
            phase: 'indexing',
            currentSubject: results[0]?.subject,
          });
        }
      }

      // Merge newly fetched emails with existing cached emails
      const mergedMap = new Map<string, IndexedEmail>();
      newlyFetchedEmails.forEach((em) => mergedMap.set(em.id, em));
      this.indexedEmails.forEach((em) => {
        if (!mergedMap.has(em.id)) {
          mergedMap.set(em.id, em);
        }
      });

      this.indexedEmails = Array.from(mergedMap.values()).sort(
        (a, b) => b.timestamp - a.timestamp
      );
      this.itemsCount = this.indexedEmails.length;

      const now = new Date();
      this.lastSyncTime = `${now.toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })}, ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

      this.persistStorage();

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
   * Natural Language Semantic & Structured Search over indexed emails
   */
  public search(query: string): SearchResultItem[] {
    if (!query || query.trim() === '' || this.indexedEmails.length === 0) {
      return [];
    }

    const rawQ = query.trim().toLowerCase();
    const tokens = rawQ.split(/\s+/).filter((t) => t.length > 1);

    // Intent & Entity Extraction
    const isAttachmentQuery =
      rawQ.includes('pdf') ||
      rawQ.includes('attachment') ||
      rawQ.includes('attachments') ||
      rawQ.includes('doc') ||
      rawQ.includes('invoice') ||
      rawQ.includes('receipt') ||
      rawQ.includes('policy') ||
      rawQ.includes('ticket');

    // Extract sender filter: e.g. "from Rahul", "from Amazon", "from my bank"
    let senderIntent = '';
    const fromMatch = rawQ.match(/from\s+([a-z0-9._-]+)/i);
    if (fromMatch) {
      senderIntent = fromMatch[1].toLowerCase();
    }

    // Score and rank indexed emails
    const scoredList = this.indexedEmails.map((email) => {
      let score = 0;
      const lowerSubject = email.subject.toLowerCase();
      const lowerSender = `${email.senderName} ${email.senderEmail}`.toLowerCase();
      const lowerSnippet = email.snippet.toLowerCase();
      const lowerBody = email.plainTextBody.toLowerCase();
      const lowerRecipients = email.recipients.join(' ').toLowerCase();

      // 1. Full query substring matching
      if (lowerSubject.includes(rawQ)) score += 50;
      if (lowerSender.includes(rawQ)) score += 40;
      if (lowerSnippet.includes(rawQ)) score += 25;
      if (lowerBody.includes(rawQ)) score += 20;

      // 2. Sender intent boost
      if (senderIntent && (lowerSender.includes(senderIntent) || lowerSubject.includes(senderIntent))) {
        score += 35;
      }

      // 3. Attachment intent boost
      if (isAttachmentQuery && email.hasAttachments) {
        score += 30;
        const matchingAttachment = email.attachments.some(
          (a) =>
            tokens.some((t) => a.filename.toLowerCase().includes(t)) ||
            (rawQ.includes('pdf') && a.mimeType.includes('pdf'))
        );
        if (matchingAttachment) score += 35;
      }

      // 4. Token matches
      tokens.forEach((token) => {
        if (lowerSubject.includes(token)) score += 12;
        if (lowerSender.includes(token)) score += 10;
        if (email.attachments.some((a) => a.filename.toLowerCase().includes(token))) score += 15;
        if (lowerSnippet.includes(token)) score += 6;
        if (lowerBody.includes(token)) score += 4;
        if (lowerRecipients.includes(token)) score += 5;
        if (email.bookingRef?.toLowerCase().includes(token)) score += 25;
        if (email.price?.toLowerCase().includes(token)) score += 20;
      });

      // 5. Recency boost (mild)
      const daysOld = (Date.now() - email.timestamp) / (1000 * 60 * 60 * 24);
      if (daysOld < 7) score += 5;
      else if (daysOld < 30) score += 3;

      return { email, score };
    });

    // Filter by threshold score > 0
    const filtered = scoredList.filter((item) => item.score > 0);
    filtered.sort((a, b) => b.score - a.score);

    // Convert top results to standard SearchResultItem
    return filtered.slice(0, 50).map(({ email }) => {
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
    });
  }

  /**
   * Searches the entire Gmail mailbox via the live Gmail API (all folders, all years, all labels)
   * and dynamically fetches, parses, and indexes any new matching messages.
   */
  public async searchLiveMailbox(token: string, query: string): Promise<SearchResultItem[]> {
    if (!token || !query || query.trim() === '') return [];

    try {
      const qParam = encodeURIComponent(query.trim());
      // Query entire mailbox with query string
      const url = `https://www.googleapis.com/gmail/v1/users/me/messages?q=${qParam}&maxResults=25`;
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

      // Check which ones are already indexed
      const existingIdMap = new Map<string, IndexedEmail>();
      this.indexedEmails.forEach((em) => existingIdMap.set(em.id, em));

      const missingIds = data.messages
        .map((m: any) => m.id)
        .filter((id: string) => !existingIdMap.has(id));

      if (missingIds.length > 0) {
        // Concurrently fetch message details
        const fetched = await Promise.all(
          missingIds.slice(0, 15).map((id: string) => this.fetchMessageDetails(token, id))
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
          this.persistStorage();
        }
      }

      // Re-run local scoring to get beautifully ranked and enriched results
      return this.search(query);
    } catch (e: any) {
      console.warn('Gmail searchLiveMailbox error:', e);
      return [];
    }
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
   * Clears all indexed Gmail data from memory and storage
   */
  public clearIndex(): void {
    this.indexedEmails = [];
    this.itemsCount = 0;
    this.lastSyncTime = 'Not Synced';
    localStorage.removeItem(STORAGE_KEY_EMAILS);
    localStorage.removeItem(STORAGE_KEY_COUNT);
    localStorage.removeItem(STORAGE_KEY_LAST_SYNC);
    localStorage.removeItem(STORAGE_KEY_LAST_TS);
    localStorage.removeItem(STORAGE_KEY_LAST_HISTORY_ID);
  }
}

export const gmailIndexer = GmailIndexer.getInstance();
