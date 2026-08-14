import { SearchResultItem, SourceType } from '../../types';

export interface SearchProvider {
  /** Unique provider identifier */
  readonly name: SourceType;
  
  /** Display label for the provider */
  readonly displayName: string;

  /**
   * Search for items matching query in this data source provider
   * Supports partial & fuzzy matching
   */
  search(query: string): Promise<SearchResultItem[]>;
}
