import { IPluginProvider, SyncResult } from './PluginProviderInterface';
import { SearchResultItem, SourceType } from '../../types';

export class GenericFuturePluginProvider implements IPluginProvider {
  readonly id: SourceType;
  readonly name: string;
  readonly displayName: string;
  readonly iconName: string;
  readonly description: string;
  readonly category: string;
  readonly requiredScopes: string[] = [];
  readonly isConnectable = false;

  public isConnected = false;
  public itemsCount = 0;
  public lastSync = 'Coming Soon';

  constructor(config: {
    id: SourceType;
    name: string;
    iconName: string;
    description: string;
    category: string;
  }) {
    this.id = config.id;
    this.name = config.name;
    this.displayName = config.name;
    this.iconName = config.iconName;
    this.description = config.description;
    this.category = config.category;
  }

  async authenticate(): Promise<boolean> {
    return false;
  }

  async sync(): Promise<SyncResult> {
    return { itemsCount: 0, summaryText: 'Service coming soon' };
  }

  async search(_query: string): Promise<SearchResultItem[]> {
    return [];
  }

  async disconnect(): Promise<boolean> {
    return false;
  }
}
