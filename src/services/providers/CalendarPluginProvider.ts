import { IPluginProvider, SyncResult } from './PluginProviderInterface';
import { SearchResultItem, SourceType } from '../../types';
import { MOCK_SEARCH_RESULTS } from '../../models/mockData';
import { googleAuthRepository } from '../GoogleAuthRepository';

export class CalendarPluginProvider implements IPluginProvider {
  readonly id: SourceType = 'calendar';
  readonly name = 'Google Calendar';
  readonly displayName = 'Google Calendar Events';
  readonly iconName = 'calendar_month';
  readonly description = 'Meetings, appointments, itineraries, and scheduled reminders.';
  readonly category = 'Calendar';
  readonly requiredScopes = ['https://www.googleapis.com/auth/calendar.readonly'];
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
        this.itemsCount = 216;
        this.lastSync = 'Just now';
        resolve({
          itemsCount: this.itemsCount,
          summaryText: 'Found 216 Calendar Events, 48 Meetings, 12 Itineraries',
          counters: {
            events: 216,
          },
        });
      }, 1000);
    });
  }

  async search(query: string): Promise<SearchResultItem[]> {
    if (!this.isConnected || !query || query.trim() === '') return [];

    const q = query.toLowerCase().trim();
    const items = MOCK_SEARCH_RESULTS.filter((item) => item.source === 'calendar');

    return items.filter((item) => {
      const titleMatch = item.title.toLowerCase().includes(q);
      const previewMatch = item.preview.toLowerCase().includes(q);
      const locationMatch = item.metadata?.location?.toLowerCase().includes(q) || false;

      return titleMatch || previewMatch || locationMatch;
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
