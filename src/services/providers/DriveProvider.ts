import { SearchProvider } from './SearchProvider';
import { SearchResultItem, SourceType } from '../../types';
import { MOCK_SEARCH_RESULTS } from '../../models/mockData';

export class DriveProvider implements SearchProvider {
  readonly name: SourceType = 'drive';
  readonly displayName = 'Google Drive';

  async search(query: string): Promise<SearchResultItem[]> {
    if (!query || query.trim() === '') return [];
    
    const q = query.toLowerCase().trim();
    const items = MOCK_SEARCH_RESULTS.filter(item => item.source === 'drive');

    return items.filter(item => {
      const titleMatch = item.title.toLowerCase().includes(q);
      const previewMatch = item.preview.toLowerCase().includes(q);
      const contentMatch = item.metadata?.contentFull?.toLowerCase().includes(q) || false;
      const tagMatch = item.metadata?.tags?.some(t => t.toLowerCase().includes(q)) || false;

      return titleMatch || previewMatch || contentMatch || tagMatch;
    });
  }
}
