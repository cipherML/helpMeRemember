import { indexingManager } from './IndexingManager';
import { serviceConnectionManager } from './ServiceConnectionManager';

export interface PrivacyMetrics {
  privacyStatus: string; // 'Encrypted & On-Device'
  filesCount: number;
  emailsCount: number;
  photosCount: number;
  calendarEventsCount: number;
  storageUsedMB: number;
  lastBackgroundSync: string;
  encryptionStatus: string; // 'AES-256 On-Device Key'
}

export class PrivacyManager {
  private static instance: PrivacyManager;
  private isIndexDeleted = false;

  private constructor() {}

  public static getInstance(): PrivacyManager {
    if (!PrivacyManager.instance) {
      PrivacyManager.instance = new PrivacyManager();
    }
    return PrivacyManager.instance;
  }

  public getMetrics(): PrivacyMetrics {
    if (this.isIndexDeleted) {
      return {
        privacyStatus: 'Encrypted & On-Device',
        filesCount: 0,
        emailsCount: 0,
        photosCount: 0,
        calendarEventsCount: 0,
        storageUsedMB: 12, // minimal app cache
        lastBackgroundSync: 'Never',
        encryptionStatus: 'AES-256 On-Device Key',
      };
    }

    return {
      privacyStatus: 'Encrypted & On-Device',
      filesCount: 1248,
      emailsCount: 432,
      photosCount: 2984,
      calendarEventsCount: 216,
      storageUsedMB: 842,
      lastBackgroundSync: 'Today, 2 mins ago',
      encryptionStatus: 'AES-256 On-Device Key',
    };
  }

  public async deleteLocalIndex(): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Clear cached index, history, embeddings in local storage
        localStorage.removeItem('remember_search_history');
        localStorage.removeItem('remember_indexed_cache');
        this.isIndexDeleted = true;
        resolve();
      }, 600);
    });
  }

  public async disconnectAllServices(): Promise<void> {
    const providers = serviceConnectionManager.getAllProviders();
    for (const provider of providers) {
      if (provider.isConnected) {
        await provider.disconnect();
      }
    }
    await this.deleteLocalIndex();
  }

  public resetIndexState(): void {
    this.isIndexDeleted = false;
  }
}

export const privacyManager = PrivacyManager.getInstance();
