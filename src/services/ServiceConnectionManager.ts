import { SourceType } from '../types';
import { IPluginProvider, SyncResult } from './providers/PluginProviderInterface';
import { GoogleDrivePluginProvider } from './providers/GoogleDrivePluginProvider';
import { GmailPluginProvider } from './providers/GmailPluginProvider';
import { CalendarPluginProvider } from './providers/CalendarPluginProvider';
import { PhotosPluginProvider } from './providers/PhotosPluginProvider';
import { GenericFuturePluginProvider } from './providers/FuturePluginProviders';

export type { IPluginProvider } from './providers/PluginProviderInterface';

export class ServiceConnectionManager {
  private static instance: ServiceConnectionManager;
  private providers: Map<SourceType, IPluginProvider> = new Map();

  private constructor() {
    this.registerDefaultProviders();
  }

  public static getInstance(): ServiceConnectionManager {
    if (!ServiceConnectionManager.instance) {
      ServiceConnectionManager.instance = new ServiceConnectionManager();
    }
    return ServiceConnectionManager.instance;
  }

  private registerDefaultProviders(): void {
    // Modular Google Plugin Providers (Incremental Authorization)
    this.registerProvider(new GoogleDrivePluginProvider());
    this.registerProvider(new GmailPluginProvider());
    this.registerProvider(new CalendarPluginProvider());
    this.registerProvider(new PhotosPluginProvider());

    // Future Extensible Service Providers (Coming Soon)
    this.registerProvider(
      new GenericFuturePluginProvider({
        id: 'onedrive',
        name: 'OneDrive',
        iconName: 'cloud_sync',
        description: 'Microsoft Cloud files and Office documents.',
        category: 'Cloud Storage',
      })
    );

    this.registerProvider(
      new GenericFuturePluginProvider({
        id: 'dropbox',
        name: 'Dropbox',
        iconName: 'inventory_2',
        description: 'Shared folders, team files, and design assets.',
        category: 'Cloud Storage',
      })
    );

    this.registerProvider(
      new GenericFuturePluginProvider({
        id: 'slack',
        name: 'Slack',
        iconName: 'forum',
        description: 'Workplace chat messages, threads, and shared snippets.',
        category: 'Messaging',
      })
    );

    this.registerProvider(
      new GenericFuturePluginProvider({
        id: 'notion',
        name: 'Notion',
        iconName: 'description',
        description: 'Personal workspace pages, notes, and team databases.',
        category: 'Workspace',
      })
    );

    this.registerProvider(
      new GenericFuturePluginProvider({
        id: 'outlook',
        name: 'Outlook',
        iconName: 'mail_lock',
        description: 'Microsoft Outlook email messages and contacts.',
        category: 'Email',
      })
    );

    this.registerProvider(
      new GenericFuturePluginProvider({
        id: 'whatsapp',
        name: 'WhatsApp',
        iconName: 'chat_bubble',
        description: 'Encrypted message backups and media attachments.',
        category: 'Messaging',
      })
    );
  }

  public registerProvider(provider: IPluginProvider): void {
    this.providers.set(provider.id, provider);
  }

  public getProvider(id: SourceType): IPluginProvider | undefined {
    return this.providers.get(id);
  }

  public getAllProviders(): IPluginProvider[] {
    return Array.from(this.providers.values());
  }

  public getConnectedProviders(): IPluginProvider[] {
    return this.getAllProviders().filter((p) => p.isConnected);
  }

  public isProviderConnected(id: SourceType): boolean {
    const provider = this.providers.get(id);
    return provider ? provider.isConnected : false;
  }

  public async authenticateService(id: SourceType): Promise<boolean> {
    const provider = this.providers.get(id);
    if (!provider || !provider.isConnectable) return false;
    return await provider.authenticate();
  }

  public async syncService(id: SourceType): Promise<SyncResult | null> {
    const provider = this.providers.get(id);
    if (!provider || !provider.isConnected) return null;
    return await provider.sync();
  }

  public async disconnectService(id: SourceType): Promise<boolean> {
    const provider = this.providers.get(id);
    if (!provider) return false;
    return await provider.disconnect();
  }
}

export const serviceConnectionManager = ServiceConnectionManager.getInstance();
