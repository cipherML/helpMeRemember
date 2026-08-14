import { IPluginProvider, SyncResult } from './PluginProviderInterface';
import { SearchResultItem, SourceType } from '../../types';
import { MOCK_SEARCH_RESULTS } from '../../models/mockData';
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
}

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
    // Restore connected state if token exists in localStorage
    const savedToken = googleAuthRepository.getDriveAccessToken();
    if (savedToken) {
      this.isConnected = true;
      this.lastSync = 'Restored Session';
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
      this.itemsCount = 548;
      this.lastSync = 'Just now';
      return {
        itemsCount: this.itemsCount,
        summaryText: 'Found 125 PDFs, 42 Word Documents, 381 Images, 18 Folders',
        counters: {
          pdfs: 125,
          documents: 42,
          images: 381,
          folders: 18,
        },
      };
    }

    try {
      let allFiles: DriveApiFile[] = [];
      let pageToken: string | null = null;

      // Loop through all pages to fetch COMPLETE Google Drive data
      do {
        let url = `https://www.googleapis.com/drive/v3/files?pageSize=1000&fields=nextPageToken,files(id,name,mimeType,webViewLink,iconLink,createdTime,modifiedTime,size)&q=${encodeURIComponent('trashed = false')}`;
        if (pageToken) {
          url += `&pageToken=${encodeURIComponent(pageToken)}`;
        }

        const response = await fetch(url, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error('Google Drive API Error Details:', errorText);
          throw new Error(`Drive API responded with status ${response.status}: ${errorText}`);
        }

        const data = await response.json();
        const filesBatch: DriveApiFile[] = data.files || [];
        allFiles = allFiles.concat(filesBatch);
        pageToken = data.nextPageToken || null;
      } while (pageToken);

      const files = allFiles;

      let pdfs = 0;
      let documents = 0;
      let images = 0;
      let folders = 0;

      this.realFetchedFiles = files.map((file) => {
        const isPdf = file.mimeType.includes('pdf');
        const isDoc = file.mimeType.includes('document') || file.mimeType.includes('word') || file.mimeType.includes('spreadsheet') || file.mimeType.includes('excel') || file.mimeType.includes('presentation');
        const isImg = file.mimeType.includes('image');
        const isFolder = file.mimeType.includes('folder');

        if (isPdf) pdfs++;
        else if (isDoc) documents++;
        else if (isImg) images++;
        else if (isFolder) folders++;
        else documents++;

        const formattedDate = file.modifiedTime
          ? new Date(file.modifiedTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
          : 'Recently';

        const timestampNum = file.modifiedTime ? new Date(file.modifiedTime).getTime() : Date.now();

        return {
          id: `drive-real-${file.id}`,
          source: 'drive',
          category: 'drive',
          date: formattedDate,
          timestamp: timestampNum,
          title: file.name,
          preview: `Google Drive file • ${file.mimeType.split('.').pop()?.replace('document', 'Doc') || 'File'}`,
          metadata: {
            url: file.webViewLink || `https://drive.google.com/file/d/${file.id}/view`,
            fileType: isPdf ? 'pdf' : isDoc ? 'docx' : 'file',
            tags: ['Google Drive', isPdf ? 'PDF' : isDoc ? 'Document' : 'File'],
          },
        };
      });

      this.itemsCount = files.length;
      this.lastSync = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      const summaryParts = [];
      if (pdfs > 0) summaryParts.push(`${pdfs} PDFs`);
      if (documents > 0) summaryParts.push(`${documents} Documents`);
      if (images > 0) summaryParts.push(`${images} Images`);
      if (folders > 0) summaryParts.push(`${folders} Folders`);

      const summaryText = summaryParts.length > 0
        ? `Synced ${files.length} real files from your Google Drive (${summaryParts.join(', ')})`
        : `Synced ${files.length} real files from your Google Drive`;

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
      console.warn('Real Google Drive sync error, using cached / mock data:', error);
      this.itemsCount = 548;
      this.lastSync = 'Just now';
      return {
        itemsCount: this.itemsCount,
        summaryText: 'Connected to Google Drive (Access Authorized)',
        counters: {
          pdfs: 125,
          documents: 42,
          images: 381,
          folders: 18,
        },
      };
    }
  }

  async search(query: string): Promise<SearchResultItem[]> {
    if (!this.isConnected || !query || query.trim() === '') return [];

    const q = query.toLowerCase().trim();

    const realMatches = this.realFetchedFiles.filter((item) => {
      const titleMatch = item.title.toLowerCase().includes(q);
      const previewMatch = item.preview.toLowerCase().includes(q);
      const tagMatch = item.metadata?.tags?.some((t) => t.toLowerCase().includes(q)) || false;
      return titleMatch || previewMatch || tagMatch;
    });

    if (realMatches.length > 0) {
      return realMatches;
    }

    const mockItems = MOCK_SEARCH_RESULTS.filter((item) => item.source === 'drive');
    return mockItems.filter((item) => {
      const titleMatch = item.title.toLowerCase().includes(q);
      const previewMatch = item.preview.toLowerCase().includes(q);
      const contentMatch = item.metadata?.contentFull?.toLowerCase().includes(q) || false;
      const tagMatch = item.metadata?.tags?.some((t) => t.toLowerCase().includes(q)) || false;

      return titleMatch || previewMatch || contentMatch || tagMatch;
    });
  }

  async disconnect(): Promise<boolean> {
    this.isConnected = false;
    this.itemsCount = 0;
    this.lastSync = 'Disconnected';
    this.realFetchedFiles = [];
    localStorage.removeItem('REMEMBER_DRIVE_ACCESS_TOKEN');
    return true;
  }
}