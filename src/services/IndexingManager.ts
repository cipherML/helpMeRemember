export interface IndexingCounters {
  pdfs: number;
  images: number;
  documents: number;
  folders: number;
  emails: number;
  total: number;
}

export interface FinalIndexedSummary {
  filesCount: number;
  emailsCount: number;
  receiptsCount: number;
  travelDocsCount: number;
  totalCount: number;
}

export type IndexingListener = (status: {
  progressPercentage: number;
  currentStageText: string;
  counters: IndexingCounters;
  currentTip: string;
  isComplete: boolean;
}) => void;

export class IndexingManager {
  private static instance: IndexingManager;

  private isRunning = false;
  private isCompleted = false;
  private progress = 0;
  private currentStage = 'Scanning Google Drive...';
  private listeners: Set<IndexingListener> = new Set();
  private intervalId: any = null;

  private counters: IndexingCounters = {
    pdfs: 0,
    images: 0,
    documents: 0,
    folders: 0,
    emails: 0,
    total: 0,
  };

  private rotatingTips = [
    'Your files stay private on device.',
    'Only connected services are searched.',
    'You can disconnect any service anytime.',
    'AI vector embeddings are computed securely.',
    'Your encryption key is unique to your Google sign-in.',
  ];

  private currentTipIndex = 0;

  private constructor() {}

  public static getInstance(): IndexingManager {
    if (!IndexingManager.instance) {
      IndexingManager.instance = new IndexingManager();
    }
    return IndexingManager.instance;
  }

  public subscribe(listener: IndexingListener): () => void {
    this.listeners.add(listener);
    // Send immediate snapshot
    this.notify();
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getStatus() {
    return {
      progressPercentage: this.progress,
      currentStageText: this.currentStage,
      counters: { ...this.counters },
      currentTip: this.rotatingTips[this.currentTipIndex],
      isComplete: this.isCompleted,
    };
  }

  public getFinalSummary(): FinalIndexedSummary {
    return {
      filesCount: 1283,
      emailsCount: 348,
      receiptsCount: 152,
      travelDocsCount: 61,
      totalCount: 1844,
    };
  }

  public startIndexing(): void {
    if (this.isRunning && !this.isCompleted) return;

    this.isRunning = true;
    this.isCompleted = false;
    this.progress = 0;
    this.counters = { pdfs: 0, images: 0, documents: 0, folders: 0, emails: 0, total: 0 };
    this.currentTipIndex = 0;

    if (this.intervalId) clearInterval(this.intervalId);

    const stages = [
      'Initializing local AI vector database...',
      'Scanning Google Drive files & folders...',
      'Extracting text from PDFs & Documents...',
      'Indexing Gmail messages & receipts...',
      'Analyzing Google Photos metadata...',
      'Finalizing search index synchronization...',
    ];

    let step = 0;

    this.intervalId = setInterval(() => {
      this.progress += 2;

      // Update counters dynamically
      if (this.progress < 30) {
        this.currentStage = stages[0];
        this.counters.folders = Math.min(19, Math.floor(this.progress * 0.7));
        this.counters.pdfs = Math.min(124, Math.floor(this.progress * 3.5));
      } else if (this.progress < 60) {
        this.currentStage = stages[1];
        this.counters.documents = Math.min(45, Math.floor((this.progress - 30) * 1.5));
        this.counters.images = Math.min(281, Math.floor((this.progress - 30) * 8.5));
      } else if (this.progress < 85) {
        this.currentStage = stages[3];
        this.counters.emails = Math.min(348, Math.floor((this.progress - 60) * 14));
      } else {
        this.currentStage = stages[5];
      }

      this.counters.total =
        this.counters.pdfs +
        this.counters.images +
        this.counters.documents +
        this.counters.folders +
        this.counters.emails;

      // Rotate tips every 20%
      if (Math.floor(this.progress / 20) !== step) {
        step = Math.floor(this.progress / 20);
        this.currentTipIndex = step % this.rotatingTips.length;
      }

      if (this.progress >= 100) {
        this.progress = 100;
        this.isCompleted = true;
        this.isRunning = false;
        this.counters = {
          pdfs: 124,
          images: 281,
          documents: 45,
          folders: 19,
          emails: 348,
          total: 817,
        };
        clearInterval(this.intervalId);
        this.intervalId = null;
      }

      this.notify();
    }, 80);
  }

  private notify(): void {
    const status = this.getStatus();
    this.listeners.forEach((listener) => listener(status));
  }
}

export const indexingManager = IndexingManager.getInstance();
