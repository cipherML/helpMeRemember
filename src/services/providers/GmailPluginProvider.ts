import { IPluginProvider, SyncResult } from './PluginProviderInterface';
import { SearchResultItem, SourceType } from '../../types';
import { MOCK_SEARCH_RESULTS } from '../../models/mockData';
import { googleAuthRepository } from '../GoogleAuthRepository';

export class GmailPluginProvider implements IPluginProvider {
  readonly id: SourceType = 'gmail';
  readonly name = 'Gmail';
  readonly displayName = 'Gmail Email & Attachments';
  readonly iconName = 'mail';
  readonly description = 'Email messages, attachments, flight tickets, and order receipts.';
  readonly category = 'Email & Messages';
  readonly requiredScopes = ['https://www.googleapis.com/auth/gmail.readonly'];
  readonly isConnectable = true;

  public isConnected = false;
  public itemsCount = 0;
  public lastSync = 'Not Synced';

  async authenticate(): Promise<boolean> {
    const success = await googleAuthRepository.authenticateScope(this.requiredScopes[0], this.name);
    if (success) {
      this.isConnected = true;
      this.lastSync = 'Just now';
    }
    return success;
  }

  async sync(): Promise<SyncResult> {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.itemsCount = 432;
        this.lastSync = 'Just now';
        resolve({
          itemsCount: this.itemsCount,
          summaryText: 'Found 432 Email Messages, 64 PDF Attachments, 18 Flight Tickets',
          counters: {
            emails: 432,
            pdfs: 64,
          },
        });
      }, 1200);
    });
  }

  async search(query: string): Promise<SearchResultItem[]> {
    if (!this.isConnected || !query || query.trim() === '') return [];

    const q = query.toLowerCase().trim();
    const items = MOCK_SEARCH_RESULTS.filter((item) => item.source === 'gmail');

    return items.filter((item) => {
      const titleMatch = item.title.toLowerCase().includes(q);
      const previewMatch = item.preview.toLowerCase().includes(q);
      const senderMatch = item.metadata?.sender?.toLowerCase().includes(q) || false;
      const contentMatch = item.metadata?.contentFull?.toLowerCase().includes(q) || false;

      return titleMatch || previewMatch || senderMatch || contentMatch;
    });
  }

  async disconnect(): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.isConnected = false;
        this.itemsCount = 0;
        this.lastSync = 'Disconnected';
        resolve(true);
      }, 400);
    });
  }
}
