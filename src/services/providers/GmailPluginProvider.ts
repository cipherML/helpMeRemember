import { IPluginProvider, SyncResult } from './PluginProviderInterface';
import { SearchResultItem, SourceType } from '../../types';
import { googleAuthRepository } from '../GoogleAuthRepository';
import { gmailIndexer, GmailSyncProgress } from '../GmailIndexer';

export class GmailPluginProvider implements IPluginProvider {
  readonly id: SourceType = 'gmail';
  readonly name = 'Gmail';
  readonly displayName = 'Gmail';
  readonly iconName = 'mail';
  readonly description = 'Search and find your emails using natural language.';
  readonly category = 'Email';
  readonly requiredScopes = ['https://www.googleapis.com/auth/gmail.readonly'];
  readonly isConnectable = true;

  public isConnected = false;
  public itemsCount = 0;
  public lastSync = 'Not Synced';

  constructor() {
    this.hydrate();
    const token = googleAuthRepository.getGmailAccessToken();
    if (token) {
      this.isConnected = true;
      // Background incremental sync
      setTimeout(() => {
        this.sync().catch((err) => console.warn('Gmail background sync error:', err));
      }, 600);
    }
  }

  private hydrate(): void {
    this.itemsCount = gmailIndexer.getItemsCount();
    this.lastSync = gmailIndexer.getLastSync();
    if (this.itemsCount > 0) {
      this.isConnected = true;
    }
  }

  async authenticate(): Promise<boolean> {
    try {
      const success = await googleAuthRepository.authenticateScope(this.requiredScopes[0], this.name);
      if (success) {
        this.isConnected = true;
        await this.sync();
      }
      return success;
    } catch (error: any) {
      console.warn('Gmail authentication failed:', error);
      throw error;
    }
  }

  async sync(options?: { onProgress?: (progress: GmailSyncProgress) => void }): Promise<SyncResult> {
    const token = googleAuthRepository.getGmailAccessToken();

    if (!token) {
      if (this.itemsCount === 0) {
        this.isConnected = false;
        this.lastSync = 'Not Synced';
      }
      return {
        itemsCount: this.itemsCount,
        summaryText: this.itemsCount > 0
          ? `Indexed ${this.itemsCount.toLocaleString()} Gmail emails (offline cache). Connect to refresh live data.`
          : 'Connect your Gmail account to search and find your emails using natural language.',
        counters: {
          emails: this.itemsCount,
        },
      };
    }

    try {
      this.isConnected = true;
      const syncResult = await gmailIndexer.sync(token, {
        onProgress: options?.onProgress,
      });

      this.itemsCount = syncResult.itemsCount;
      this.lastSync = syncResult.lastSyncedTimestamp;

      return {
        itemsCount: this.itemsCount,
        summaryText: syncResult.summaryText,
        counters: syncResult.counters,
      };
    } catch (error: any) {
      if (error?.message === 'TOKEN_EXPIRED') {
        this.lastSync = 'Session Expired (Reconnect)';
        return {
          itemsCount: this.itemsCount,
          summaryText: 'Gmail connection expired. Please reconnect to sync latest emails.',
          counters: { emails: this.itemsCount },
        };
      }

      console.error('Gmail sync encountered an issue:', error);
      return {
        itemsCount: this.itemsCount,
        summaryText: 'Gmail sync couldn\'t be completed. Your existing indexed emails are still available.',
        counters: { emails: this.itemsCount },
      };
    }
  }

  async search(query: string): Promise<SearchResultItem[]> {
    if (!this.isConnected || !query || query.trim() === '') return [];

    // 1. Search locally indexed real Gmail messages using natural language semantic matching
    const localResults = gmailIndexer.search(query);
    if (localResults.length > 0) {
      return localResults;
    }

    // 2. Direct real-time Gmail API query if token is present
    const token = googleAuthRepository.getGmailAccessToken();
    if (token) {
      try {
        const qParam = encodeURIComponent(query.trim());
        const response = await fetch(
          `https://www.googleapis.com/gmail/v1/users/me/messages?q=${qParam}&maxResults=15`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (response.ok) {
          const data = await response.json();
          if (data.messages && Array.isArray(data.messages)) {
            // Trigger quick background index of these matched messages
            const fetched = await Promise.all(
              data.messages.slice(0, 8).map(async (m: { id: string }) => {
                const detailRes = await fetch(
                  `https://www.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=full`,
                  { headers: { Authorization: `Bearer ${token}` } }
                );
                if (detailRes.ok) {
                  return detailRes.json();
                }
                return null;
              })
            );

            const items: SearchResultItem[] = [];
            fetched.forEach((msg) => {
              if (!msg) return;
              const headers: Record<string, string> = {};
              if (msg.payload?.headers) {
                msg.payload.headers.forEach((h: { name: string; value: string }) => {
                  headers[h.name.toLowerCase()] = h.value;
                });
              }

              const subject = headers['subject'] || '(No Subject)';
              const from = headers['from'] || 'Unknown Sender';
              const dateStr = headers['date'] || '';
              const timestampNum = msg.internalDate ? parseInt(msg.internalDate, 10) : dateStr ? new Date(dateStr).getTime() : Date.now();
              const formattedDate = new Date(timestampNum).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              });

              items.push({
                id: `gmail-real-${msg.id}`,
                title: subject,
                preview: msg.snippet || 'Gmail email message',
                source: 'gmail',
                category: 'email',
                date: formattedDate,
                timestamp: timestampNum,
                metadata: {
                  sender: from,
                  url: msg.threadId
                    ? `https://mail.google.com/mail/u/0/#inbox/${msg.threadId}`
                    : `https://mail.google.com/mail/u/0/#all/${msg.id}`,
                  tags: ['Gmail', 'Email'],
                  contentFull: msg.snippet,
                },
              });
            });

            if (items.length > 0) return items;
          }
        }
      } catch (err) {
        console.warn('Real-time Gmail query error:', err);
      }
    }

    return [];
  }

  async disconnect(): Promise<boolean> {
    this.isConnected = false;
    this.itemsCount = 0;
    this.lastSync = 'Not Connected';
    gmailIndexer.clearIndex();
    googleAuthRepository.clearGmailAccessToken();
    return true;
  }
}
