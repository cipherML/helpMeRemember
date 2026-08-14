import { SearchProvider } from './SearchProvider';
import { SearchResultItem, SourceType } from '../../types';
import { MOCK_SEARCH_RESULTS } from '../../models/mockData';

export class GmailProvider implements SearchProvider {
  readonly name: SourceType = 'gmail';
  readonly displayName = 'Gmail';

  async search(query: string): Promise<SearchResultItem[]> {
    if (!query || query.trim() === '') return [];
    
    const q = query.toLowerCase().trim();
    const gmailItems = MOCK_SEARCH_RESULTS.filter(item => item.source === 'gmail');

    return gmailItems.filter(item => {
      const titleMatch = item.title.toLowerCase().includes(q);
      const previewMatch = item.preview.toLowerCase().includes(q);
      const senderMatch = item.metadata?.sender?.toLowerCase().includes(q) || false;
      const contentMatch = item.metadata?.contentFull?.toLowerCase().includes(q) || false;
      const tagMatch = item.metadata?.tags?.some(t => t.toLowerCase().includes(q)) || false;

      return titleMatch || previewMatch || senderMatch || contentMatch || tagMatch;
    });
  }
}
