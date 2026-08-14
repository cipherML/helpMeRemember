import { IPluginProvider, SyncResult } from './PluginProviderInterface';
import { SearchResultItem, SourceType } from '../../types';
import { MOCK_SEARCH_RESULTS } from '../../models/mockData';
import { googleAuthRepository } from '../GoogleAuthRepository';

export class PhotosPluginProvider implements IPluginProvider {
  readonly id: SourceType = 'photos';
  readonly name = 'Google Photos';
  readonly displayName = 'Google Photos & Media';
  readonly iconName = 'photo_library';
  readonly description = 'Personal photos, screenshots, photo receipts, and document scans.';
  readonly category = 'Media & Photos';
  readonly requiredScopes = ['https://www.googleapis.com/auth/photoslibrary.readonly'];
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
        this.itemsCount = 2984;
        this.lastSync = 'Just now';
        resolve({
          itemsCount: this.itemsCount,
          summaryText: 'Found 2,984 Photos, 142 Document Screenshots, 86 Photo Receipts',
          counters: {
            images: 2984,
          },
        });
      }, 1400);
    });
  }

  async search(query: string): Promise<SearchResultItem[]> {
    if (!this.isConnected || !query || query.trim() === '') return [];

    const q = query.toLowerCase().trim();
    const items = MOCK_SEARCH_RESULTS.filter((item) => item.source === 'photos');

    return items.filter((item) => {
      const titleMatch = item.title.toLowerCase().includes(q);
      const previewMatch = item.preview.toLowerCase().includes(q);
      const tagMatch = item.metadata?.tags?.some((t) => t.toLowerCase().includes(q)) || false;

      return titleMatch || previewMatch || tagMatch;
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
