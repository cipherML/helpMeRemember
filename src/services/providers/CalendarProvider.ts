import { SearchProvider } from './SearchProvider';
import { SearchResultItem, SourceType } from '../../types';
import { MOCK_SEARCH_RESULTS } from '../../models/mockData';

export class CalendarProvider implements SearchProvider {
  readonly name: SourceType = 'calendar';
  readonly displayName = 'Google Calendar';

  async search(query: string): Promise<SearchResultItem[]> {
    if (!query || query.trim() === '') return [];
    
    const q = query.toLowerCase().trim();
    const items = MOCK_SEARCH_RESULTS.filter(item => item.source === 'calendar');

    return items.filter(item => {
      const titleMatch = item.title.toLowerCase().includes(q);
      const previewMatch = item.preview.toLowerCase().includes(q);
      const locationMatch = item.metadata?.location?.toLowerCase().includes(q) || false;
      const participantMatch = item.metadata?.participants?.some(p => p.toLowerCase().includes(q)) || false;

      return titleMatch || previewMatch || locationMatch || participantMatch;
    });
  }
}
