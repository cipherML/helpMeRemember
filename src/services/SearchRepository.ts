import { SearchResultItem, CategoryType, CollectionType } from '../types';
import { MOCK_SEARCH_RESULTS } from '../models/mockData';
import { serviceConnectionManager } from './ServiceConnectionManager';

export class SearchRepository {
  /**
   * Search across all connected plugin providers with optional category and collection filtering
   */
  public async search(
    query: string,
    categoryFilter: CategoryType = 'all',
    collectionFilter?: CollectionType
  ): Promise<SearchResultItem[]> {
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
      if (collectionFilter) {
        return MOCK_SEARCH_RESULTS.filter(
          (item) =>
            item.collection === collectionFilter &&
            (item.source === 'files' ||
              item.source === 'notes' ||
              serviceConnectionManager.isProviderConnected(item.source))
        );
      }
      return [];
    }

    // Get all registered providers from serviceConnectionManager
    const providers = serviceConnectionManager.getAllProviders();

    // Execute search across connected providers
    const searchPromises = providers.map((provider) =>
      provider.search(trimmedQuery).catch(() => [])
    );

    const providerResults = await Promise.all(searchPromises);
    let combinedResults = providerResults.flat();

    const isGmailConnected = serviceConnectionManager.isProviderConnected('gmail');

    // Fallback: search local mock dataset for offline demo sources (e.g. chats, photos)
    // but strictly exclude mock emails if Gmail is actually connected.
    if (combinedResults.length === 0) {
      const q = trimmedQuery.toLowerCase();
      combinedResults = MOCK_SEARCH_RESULTS.filter((item) => {
        // If Gmail is connected, never show mock Gmail items
        if (item.source === 'gmail' && isGmailConnected) {
          return false;
        }

        const isSourceConnected =
          item.source === 'files' ||
          item.source === 'notes' ||
          serviceConnectionManager.isProviderConnected(item.source);

        if (!isSourceConnected) return false;

        return (
          item.title.toLowerCase().includes(q) ||
          item.preview.toLowerCase().includes(q) ||
          item.source.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          (item.metadata?.tags && item.metadata.tags.some((t) => t.toLowerCase().includes(q))) ||
          (item.metadata?.sender && item.metadata.sender.toLowerCase().includes(q)) ||
          (item.metadata?.contentFull && item.metadata.contentFull.toLowerCase().includes(q))
        );
      });
    }

    // Filter by connected sources strictly (never show disconnected sources unless local files/notes)
    combinedResults = combinedResults.filter(
      (item) =>
        item.source === 'files' ||
        item.source === 'notes' ||
        serviceConnectionManager.isProviderConnected(item.source)
    );

    // If Gmail is connected, ensure NO mock gmail items slipped through
    if (isGmailConnected) {
      combinedResults = combinedResults.filter(
        (item) => !(item.source === 'gmail' && !item.id.startsWith('gmail-real-'))
      );
    }

    // Filter by Category Chip
    if (categoryFilter !== 'all') {
      combinedResults = combinedResults.filter((item) => {
        if (categoryFilter === 'email') return item.source === 'gmail' || item.category === 'email';
        if (categoryFilter === 'chats') return item.source === 'whatsapp' || item.category === 'chats';
        if (categoryFilter === 'photos') return item.source === 'photos' || item.category === 'photos';
        if (categoryFilter === 'files')
          return item.source === 'files' || item.source === 'drive' || item.category === 'files';
        if (categoryFilter === 'calendar') return item.source === 'calendar' || item.category === 'calendar';
        if (categoryFilter === 'notes') return item.source === 'notes' || item.category === 'notes';
        if (categoryFilter === 'drive') return item.source === 'drive';
        return item.category === categoryFilter;
      });
    }

    // Filter by Collection if specified
    if (collectionFilter) {
      combinedResults = combinedResults.filter((item) => item.collection === collectionFilter);
    }

    // Remove duplicates by ID
    const uniqueMap = new Map<string, SearchResultItem>();
    combinedResults.forEach((item) => uniqueMap.set(item.id, item));

    // Sort primarily by Relevance Score (descending), secondary by Timestamp (recency)
    return Array.from(uniqueMap.values()).sort((a, b) => {
      const scoreA = a.relevanceScore ?? 0;
      const scoreB = b.relevanceScore ?? 0;
      if (scoreA !== scoreB) {
        return scoreB - scoreA;
      }
      return b.timestamp - a.timestamp;
    });
  }

  /**
   * Get search results grouped by source
   */
  public groupResultsBySource(results: SearchResultItem[]): Record<string, SearchResultItem[]> {
    const grouped: Record<string, SearchResultItem[]> = {};
    results.forEach((item) => {
      if (!grouped[item.source]) {
        grouped[item.source] = [];
      }
      grouped[item.source].push(item);
    });
    return grouped;
  }
}

export const searchRepository = new SearchRepository();
