/**
 * Robust IndexedDB storage manager for Gmail email index caching.
 * Can store tens of thousands of emails safely with fast key-value lookups.
 */

import { IndexedEmail } from './GmailIndexer';

const DB_NAME = 'RememberGmailDB_v1';
const DB_VERSION = 1;
const STORE_EMAILS = 'emails';
const STORE_METADATA = 'metadata';

class GmailStorage {
  private dbPromise: Promise<IDBDatabase> | null = null;

  private getDB(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      if (typeof window === 'undefined' || !window.indexedDB) {
        return reject(new Error('IndexedDB not supported in this environment'));
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_EMAILS)) {
          const emailStore = db.createObjectStore(STORE_EMAILS, { keyPath: 'id' });
          emailStore.createIndex('timestamp', 'timestamp', { unique: false });
          emailStore.createIndex('senderEmail', 'senderEmail', { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_METADATA)) {
          db.createObjectStore(STORE_METADATA, { keyPath: 'key' });
        }
      };

      request.onsuccess = (event) => {
        resolve((event.target as IDBOpenDBRequest).result);
      };

      request.onerror = (event) => {
        console.warn('IndexedDB open error:', (event.target as IDBOpenDBRequest).error);
        reject((event.target as IDBOpenDBRequest).error);
      };
    });

    return this.dbPromise;
  }

  /**
   * Saves a list of emails to IndexedDB in a single transaction
   */
  public async saveEmails(emails: IndexedEmail[]): Promise<void> {
    if (!emails || emails.length === 0) return;
    try {
      const db = await this.getDB();
      return new Promise<void>((resolve, reject) => {
        const tx = db.transaction([STORE_EMAILS], 'readwrite');
        const store = tx.objectStore(STORE_EMAILS);

        emails.forEach((email) => {
          store.put(email);
        });

        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (e) {
      console.warn('IndexedDB saveEmails error, using fallback:', e);
    }
  }

  /**
   * Loads all emails from IndexedDB
   */
  public async loadAllEmails(): Promise<IndexedEmail[]> {
    try {
      const db = await this.getDB();
      return new Promise<IndexedEmail[]>((resolve, reject) => {
        const tx = db.transaction([STORE_EMAILS], 'readonly');
        const store = tx.objectStore(STORE_EMAILS);
        const req = store.getAll();

        req.onsuccess = () => {
          const list = (req.result as IndexedEmail[]) || [];
          list.sort((a, b) => b.timestamp - a.timestamp);
          resolve(list);
        };
        req.onerror = () => reject(req.error);
      });
    } catch (e) {
      console.warn('IndexedDB loadAllEmails error:', e);
      return [];
    }
  }

  /**
   * Clears all stored Gmail emails and metadata
   */
  public async clearAll(): Promise<void> {
    try {
      const db = await this.getDB();
      return new Promise<void>((resolve, reject) => {
        const tx = db.transaction([STORE_EMAILS, STORE_METADATA], 'readwrite');
        tx.objectStore(STORE_EMAILS).clear();
        tx.objectStore(STORE_METADATA).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (e) {
      console.warn('IndexedDB clearAll error:', e);
    }
  }
}

export const gmailStorage = new GmailStorage();
