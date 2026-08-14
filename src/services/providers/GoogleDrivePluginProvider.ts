import { IPluginProvider, SyncResult } from './PluginProviderInterface';
import { SearchResultItem, SourceType } from '../../types';
import { googleAuthRepository } from '../GoogleAuthRepository';

interface DriveApiFile {
  id: string;
  name: string;
  mimeType: string;
  webViewLink?: string;
  iconLink?: string;
  createdTime?: string;
  modifiedTime?: string;
  size?: string;
  description?: string;
}

const CACHE_KEY_FILES = 'REMEMBER_DRIVE_INDEXED_FILES_V1';
const CACHE_KEY_COUNT = 'REMEMBER_DRIVE_ITEMS_COUNT_V1';
const CACHE_KEY_LAST_SYNC = 'REMEMBER_DRIVE_LAST_SYNC_V1';

export class GoogleDrivePluginProvider implements IPluginProvider {
  readonly id: SourceType = 'drive';
  readonly name = 'Google Drive';
  readonly displayName = 'Google Drive';
  readonly iconName = 'folder_open';
  readonly description = 'Documents, spreadsheets, PDFs, and presentations stored in Drive.';
  readonly category = 'Files & Docs';
  readonly requiredScopes = ['https://www.googleapis.com/auth/drive.readonly'];
  readonly isConnectable = true;

  public isConnected = false;
  public itemsCount = 0;
  public lastSync = 'Not Synced';

  private realFetchedFiles: SearchResultItem[] = [];

  constructor() {
    this.hydrateFromCache();
    const savedToken = googleAuthRepository.getDriveAccessToken();
    if (savedToken) {
      this.isConnected = true;
      // Background sync without blocking initial view
      setTimeout(() => {
        this.sync().catch((e) => console.warn('Drive background sync failed:', e));
      }, 500);
    }
  }

  private hydrateFromCache() {
    try {
      const cached = localStorage.getItem(CACHE_KEY_FILES);
      if (cached) {
        this.realFetchedFiles = JSON.parse(cached);
        this.itemsCount = this.realFetchedFiles.length;
        this.isConnected = true;
      }
      const cachedCount = localStorage.getItem(CACHE_KEY_COUNT);
      if (cachedCount) {
        this.itemsCount = parseInt(cachedCount, 10) || this.realFetchedFiles.length;
      }
      const cachedSync = localStorage.getItem(CACHE_KEY_LAST_SYNC);
      if (cachedSync) {
        this.lastSync = cachedSync;
      }
    } catch (e) {
      console.warn('Failed to hydrate Google Drive cache:', e);
    }
  }

  private persistCache() {
    try {
      localStorage.setItem(CACHE_KEY_FILES, JSON.stringify(this.realFetchedFiles));
      localStorage.setItem(CACHE_KEY_COUNT, this.itemsCount.toString());
      localStorage.setItem(CACHE_KEY_LAST_SYNC, this.lastSync);
    } catch (e) {
      console.warn('Failed to persist Google Drive cache:', e);
    }
  }

  async authenticate(): Promise<boolean> {
    const success = await googleAuthRepository.authenticateScope(this.requiredScopes[0], this.name);
    if (success) {
      this.isConnected = true;
      this.lastSync = 'Just now';
      await this.sync();
    }
    return success;
  }

  async sync(): Promise<SyncResult> {
    const token = googleAuthRepository.getDriveAccessToken();

    if (!token) {
      if (this.realFetchedFiles.length === 0) {
        this.isConnected = false;
        this.itemsCount = 0;
        this.lastSync = 'Not Synced';
      }
      return {
        itemsCount: this.itemsCount,
        summaryText: this.realFetchedFiles.length > 0 
          ? `Indexed ${this.itemsCount} Google Drive files (offline cache). Connect to refresh.` 
          : 'Connect your Google Drive account to search your personal documents and files.',
        counters: {},
      };
    }

    try {
      this.isConnected = true;
      let allFiles: DriveApiFile[] = [];
      let pageToken: string | undefined = undefined;

      // Fetch pages from real Drive API (up to 500 files)
      do {
        const url: string = `https://www.googleapis.com/drive/v3/files?pageSize=100&fields=nextPageToken,files(id,name,mimeType,webViewLink,iconLink,createdTime,modifiedTime,size,description)&q=trashed%20%3D%20false${
          pageToken ? `&pageToken=${pageToken}` : ''
        }`;

        const response = await fetch(url, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          const errorText = await response.text();
          if (response.status === 401) {
            console.warn('Google Drive token expired or unauthorized. Preserving cached files.');
            this.lastSync = 'Session Expired (Reconnect)';
            this.persistCache();
            return {
              itemsCount: this.itemsCount,
              summaryText: `Indexed ${this.itemsCount} Drive files. Reconnect to refresh live data.`,
              counters: {},
            };
          }
          throw new Error(`Drive API responded with status ${response.status}: ${errorText}`);
        }

        const data = await response.json();
        if (data.files && Array.isArray(data.files)) {
          allFiles = allFiles.concat(data.files);
        }
        pageToken = data.nextPageToken;
      } while (pageToken && allFiles.length < 500);

      let pdfs = 0;
      let documents = 0;
      let images = 0;
      let folders = 0;

      this.realFetchedFiles = allFiles.map((file) => {
        const isPdf = file.mimeType.includes('pdf');
        const isDoc =
          file.mimeType.includes('document') ||
          file.mimeType.includes('word') ||
          file.mimeType.includes('spreadsheet') ||
          file.mimeType.includes('excel') ||
          file.mimeType.includes('presentation') ||
          file.mimeType.includes('text');
        const isImg = file.mimeType.includes('image');
        const isFolder = file.mimeType.includes('folder');

        if (isPdf) pdfs++;
        else if (isDoc) documents++;
        else if (isImg) images++;
        else if (isFolder) folders++;
        else documents++;

        const formattedDate = file.modifiedTime
          ? new Date(file.modifiedTime).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })
          : 'Recently';

        const timestampNum = file.modifiedTime ? new Date(file.modifiedTime).getTime() : Date.now();
        const ext = file.name.split('.').pop()?.toUpperCase() || 'FILE';

        return {
          id: `drive-real-${file.id}`,
          source: 'drive',
          category: 'drive',
          date: formattedDate,
          timestamp: timestampNum,
          title: file.name,
          preview: file.description || `Google Drive file • ${ext} document stored in your Drive.`,
          metadata: {
            url: file.webViewLink || `https://drive.google.com/file/d/${file.id}/view`,
            fileType: isPdf ? 'pdf' : isDoc ? 'docx' : isFolder ? 'folder' : 'file',
            fileSize: file.size ? `${(parseInt(file.size, 10) / (1024 * 1024)).toFixed(1)} MB` : undefined,
            tags: ['Google Drive', isPdf ? 'PDF' : isDoc ? 'Document' : isFolder ? 'Folder' : ext],
          },
        };
      });

      this.itemsCount = allFiles.length;
      this.lastSync = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      this.persistCache();

      const summaryParts = [];
      if (pdfs > 0) summaryParts.push(`${pdfs} PDFs`);
      if (documents > 0) summaryParts.push(`${documents} Documents`);
      if (images > 0) summaryParts.push(`${images} Images`);
      if (folders > 0) summaryParts.push(`${folders} Folders`);

      const summaryText =
        summaryParts.length > 0
          ? `Synced ${allFiles.length} real files from your Google Drive (${summaryParts.join(', ')})`
          : `Synced ${allFiles.length} real files from your Google Drive`;

      return {
        itemsCount: this.itemsCount,
        summaryText,
        counters: {
          pdfs,
          documents,
          images,
          folders,
        },
      };
    } catch (error) {
      console.error('Real Google Drive sync error:', error);
      return {
        itemsCount: this.realFetchedFiles.length,
        summaryText: 'Sync encountered an issue. Using cached files.',
        counters: {},
      };
    }
  }

  async search(query: string): Promise<SearchResultItem[]> {
    if (this.realFetchedFiles.length === 0) {
      this.hydrateFromCache();
    }

    if (!query || query.trim() === '') return [];

    const q = query.toLowerCase().trim();

    // 1. Search locally in indexed real fetched files (instantly available)
    if (this.realFetchedFiles.length > 0) {
      const localMatches = this.realFetchedFiles.filter((item) => {
        const titleMatch = item.title.toLowerCase().includes(q);
        const previewMatch = item.preview.toLowerCase().includes(q);
        const tagMatch = item.metadata?.tags?.some((t) => t.toLowerCase().includes(q)) || false;
        return titleMatch || previewMatch || tagMatch;
      });

      if (localMatches.length > 0) {
        return localMatches;
      }
    }

    // 2. Query Google Drive API directly if token is present
    const token = googleAuthRepository.getDriveAccessToken();
    if (token) {
      try {
        const driveSearchQuery = encodeURIComponent(`name contains '${query.replace(/'/g, "\\'")}' and trashed = false`);
        const response = await fetch(
          `https://www.googleapis.com/drive/v3/files?q=${driveSearchQuery}&pageSize=20&fields=files(id,name,mimeType,webViewLink,iconLink,createdTime,modifiedTime,size,description)`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.ok) {
          const data = await response.json();
          if (data.files && Array.isArray(data.files)) {
            return data.files.map((file: DriveApiFile) => {
              const isPdf = file.mimeType.includes('pdf');
              const isDoc =
                file.mimeType.includes('document') ||
                file.mimeType.includes('word') ||
                file.mimeType.includes('spreadsheet') ||
                file.mimeType.includes('excel') ||
                file.mimeType.includes('text');
              const ext = file.name.split('.').pop()?.toUpperCase() || 'FILE';

              return {
                id: `drive-real-${file.id}`,
                source: 'drive',
                category: 'drive',
                date: file.modifiedTime
                  ? new Date(file.modifiedTime).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })
                  : 'Recently',
                timestamp: file.modifiedTime ? new Date(file.modifiedTime).getTime() : Date.now(),
                title: file.name,
                preview: file.description || `Google Drive file • ${ext} document stored in your Drive.`,
                metadata: {
                  url: file.webViewLink || `https://drive.google.com/file/d/${file.id}/view`,
                  fileType: isPdf ? 'pdf' : isDoc ? 'docx' : 'file',
                  tags: ['Google Drive', isPdf ? 'PDF' : isDoc ? 'Document' : ext],
                },
              };
            });
          }
        }
      } catch (err) {
        console.warn('Real-time Drive API query error:', err);
      }
    }

    return [];
  }

  async disconnect(): Promise<boolean> {
    this.isConnected = false;
    this.itemsCount = 0;
    this.lastSync = 'Disconnected';
    this.realFetchedFiles = [];
    localStorage.removeItem(CACHE_KEY_FILES);
    localStorage.removeItem(CACHE_KEY_COUNT);
    localStorage.removeItem(CACHE_KEY_LAST_SYNC);
    localStorage.removeItem('REMEMBER_DRIVE_ACCESS_TOKEN');
    localStorage.removeItem('REMEMBER_DRIVE_TOKEN_TIMESTAMP');
    localStorage.removeItem('REMEMBER_CONNECTED_EMAIL');
    return true;
  }
}
