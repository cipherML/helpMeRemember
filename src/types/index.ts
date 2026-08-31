export type SourceType = 
  | 'gmail' 
  | 'drive' 
  | 'photos' 
  | 'calendar' 
  | 'files' 
  | 'notes' 
  | 'whatsapp'
  | 'slack'
  | 'onedrive'
  | 'dropbox'
  | 'notion'
  | 'outlook';

export type CategoryType = 
  | 'all' 
  | 'email' 
  | 'chats' 
  | 'photos' 
  | 'files' 
  | 'drive' 
  | 'calendar' 
  | 'notes';

export type CollectionType = 
  | 'travel' 
  | 'bills' 
  | 'receipts' 
  | 'identity' 
  | 'shopping' 
  | 'projects' 
  | 'health' 
  | 'personal';

export interface SearchResultItem {
  id: string;
  title: string;
  preview: string;
  source: SourceType;
  category: CategoryType;
  date: string;
  timestamp: number; // for chronological sorting
  collection?: CollectionType;
  relevanceScore?: number;
  metadata?: {
    fileSize?: string;
    fileType?: string;
    location?: string;
    sender?: string;
    recipients?: string[];
    participants?: string[];
    albumCount?: number;
    imageUrl?: string;
    bookingRef?: string;
    price?: string;
    tags?: string[];
    contentFull?: string;
    url?: string;
    status?: string;
    attachments?: any[];
  };
}

export interface AISynthesisKeyPoint {
  icon: string;
  text: string;
  source: SourceType;
  sourceLabel: string;
  titleBold?: string;
  details?: string;
}

export interface AISynthesis {
  query: string;
  title: string;
  summary: string;
  keyPoints: AISynthesisKeyPoint[];
  sourcesFoundCount: number;
  detailedSynthesis?: string;
}

export interface ConnectedApp {
  id: SourceType;
  name: string;
  iconName: string;
  connected: boolean;
  itemsCount: number;
  lastSync: string;
  category: string;
  isFuture?: boolean;
}

export interface AppPermission {
  id: 'storage' | 'google' | 'calendar' | 'camera' | 'notifications';
  name: string;
  description: string;
  iconName: string;
  granted: boolean;
  required: boolean;
}

export interface CollectionInfo {
  id: CollectionType;
  title: string;
  count: number;
  iconName: string;
  gradient: string;
  accentColor: string;
  description: string;
}

export interface TimelineGroup {
  timeframe: 'Today' | 'Yesterday' | 'Last Week' | 'Older';
  dateLabel?: string;
  events: TimelineEvent[];
}

export interface TimelineEvent {
  id: string;
  title: string;
  time: string;
  description: string;
  timestamp: number;
  locationImage?: string;
  locationName?: string;
  items: {
    id: string;
    type: 'calendar' | 'file' | 'email' | 'photo' | 'receipt' | 'note';
    label: string;
    subtext?: string;
    icon: string;
    colorClass: string;
  }[];
}
