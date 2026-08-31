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

  async sync(options?: { onProgress?: (progress: GmailSyncProgress) => void; maxMessages?: number }): Promise<SyncResult> {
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
        maxMessages: options?.maxMessages,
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

    const token = googleAuthRepository.getGmailAccessToken();

    // 1. If connected with active token, run live cloud mailbox search to ensure all years/folders are covered
    if (token) {
      try {
        const liveResults = await gmailIndexer.searchLiveMailbox(token, query);
        if (liveResults && liveResults.length > 0) {
          return liveResults;
        }
      } catch (err) {
        console.warn('Gmail live mailbox search fallback:', err);
      }
    }

    // 2. Fallback to local indexed messages using precision relevance scoring
    return gmailIndexer.search(query);
  }

  async disconnect(): Promise<boolean> {
    this.isConnected = false;
    this.itemsCount = 0;
    this.lastSync = 'Not Connected';
    await gmailIndexer.clearIndex();
    googleAuthRepository.clearGmailAccessToken();
    return true;
  }
}
