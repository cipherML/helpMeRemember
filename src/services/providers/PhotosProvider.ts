import { SearchProvider } from './SearchProvider';
import { SearchResultItem, SourceType } from '../../types';
import { MOCK_SEARCH_RESULTS } from '../../models/mockData';

export class PhotosProvider implements SearchProvider {
  readonly name: SourceType = 'photos';
  readonly displayName = 'Google Photos';

  async search(query: string): Promise<SearchResultItem[]> {
    if (!query || query.trim() === '') return [];
    
    const q = query.toLowerCase().trim();
    const items = MOCK_SEARCH_RESULTS.filter(item => item.source === 'photos');

    return items.filter(item => {
      const titleMatch = item.title.toLowerCase().includes(q);
      const previewMatch = item.preview.toLowerCase().includes(q);
      const locationMatch = item.metadata?.location?.toLowerCase().includes(q) || false;
      const tagMatch = item.metadata?.tags?.some(t => t.toLowerCase().includes(q)) || false;

      return titleMatch || previewMatch || locationMatch || tagMatch;
    });
  }
}
