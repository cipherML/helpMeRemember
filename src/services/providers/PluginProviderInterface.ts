import { SearchResultItem, SourceType } from '../../types';

export interface SyncResult {
  itemsCount: number;
  summaryText: string;
  counters?: {
    pdfs?: number;
    documents?: number;
    images?: number;
    folders?: number;
    emails?: number;
    events?: number;
  };
}

export interface IPluginProvider {
  id: SourceType;
  name: string;
  displayName: string;
  iconName: string;
  description: string;
  category: string;
  requiredScopes: string[];
  isConnectable: boolean;
  isConnected: boolean;
  itemsCount: number;
  lastSync: string;

  /**
   * Request incremental OAuth authorization for this specific service scope
   */
  authenticate(): Promise<boolean>;

  /**
   * Perform background sync / indexing of metadata and vector embeddings
   */
  sync(): Promise<SyncResult>;

  /**
   * Search indexed items for this provider
   */
  search(query: string): Promise<SearchResultItem[]>;

  /**
   * Revoke scope & clear local index for this provider only
   */
  disconnect(): Promise<boolean>;
}
