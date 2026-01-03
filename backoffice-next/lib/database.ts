/**
 * IndexedDB Database Manager for Next.js
 */

export interface Media {
  id: number;
  name: string;
  type: 'image' | 'video';
  mimeType: string;
  size: number;
  url: string;
  data?: string; // Base64 data for images/videos to prevent URL expiration
  thumbnailUrl?: string;
  youtubeId?: string;
  youtubeUrl?: string;
  folderId?: number | null;
  title: string;
  description: string;
  tags: string[];
  visible: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Folder {
  id: number;
  name: string;
  description?: string;
  parentId?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface Collection {
  id: number;
  name: string;
  description?: string;
  mediaIds: number[];
  createdAt: string;
  updatedAt: string;
}

class MediaDatabase {
  private dbName = 'MediaLibraryDB';
  private version = 1;
  private db: IDBDatabase | null = null;

  async init(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Media store
        if (!db.objectStoreNames.contains('media')) {
          const mediaStore = db.createObjectStore('media', { keyPath: 'id', autoIncrement: true });
          mediaStore.createIndex('folderId', 'folderId', { unique: false });
          mediaStore.createIndex('type', 'type', { unique: false });
          mediaStore.createIndex('tags', 'tags', { unique: false, multiEntry: true });
        }

        // Folders store
        if (!db.objectStoreNames.contains('folders')) {
          const folderStore = db.createObjectStore('folders', { keyPath: 'id', autoIncrement: true });
          folderStore.createIndex('parentId', 'parentId', { unique: false });
        }

        // Collections store
        if (!db.objectStoreNames.contains('collections')) {
          const collectionStore = db.createObjectStore('collections', { keyPath: 'id', autoIncrement: true });
          collectionStore.createIndex('mediaIds', 'mediaIds', { unique: false, multiEntry: true });
        }
      };
    });
  }

  async addMedia(media: Omit<Media, 'id'>): Promise<number> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['media'], 'readwrite');
      const store = transaction.objectStore('media');
      const request = store.add(media);

      request.onsuccess = () => {
        transaction.oncomplete = () => resolve(request.result as number);
        transaction.onerror = () => reject(transaction.error);
      };

      request.onerror = () => reject(request.error);
    });
  }

  async getAllMedia(folderId?: number | null): Promise<Media[]> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['media'], 'readonly');
      const store = transaction.objectStore('media');

      let request: IDBRequest<Media[]>;
      if (folderId !== undefined && folderId !== null) {
        const index = store.index('folderId');
        request = index.getAll(folderId);
      } else {
        request = store.getAll();
      }

      request.onsuccess = () => {
        const result = request.result;
        resolve(Array.isArray(result) ? result : []);
      };

      request.onerror = () => reject(request.error);
    });
  }

  async updateMedia(id: number, updates: Partial<Media>): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['media'], 'readwrite');
      const store = transaction.objectStore('media');
      const getRequest = store.get(id);

      getRequest.onsuccess = () => {
        const media = getRequest.result;
        if (media) {
          Object.assign(media, updates, { updatedAt: new Date().toISOString() });
          const putRequest = store.put(media);
          putRequest.onsuccess = () => {
            transaction.oncomplete = () => resolve();
            transaction.onerror = () => reject(transaction.error);
          };
          putRequest.onerror = () => reject(putRequest.error);
        } else {
          reject(new Error('Media not found'));
        }
      };

      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  async deleteMedia(id: number): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['media'], 'readwrite');
      const store = transaction.objectStore('media');
      const request = store.delete(id);

      request.onsuccess = () => {
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
      };

      request.onerror = () => reject(request.error);
    });
  }

  async getAllFolders(parentId?: number | null): Promise<Folder[]> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['folders'], 'readonly');
      const store = transaction.objectStore('folders');

      let request: IDBRequest<Folder[]>;
      if (parentId !== undefined && parentId !== null) {
        const index = store.index('parentId');
        request = index.getAll(parentId);
      } else {
        request = store.getAll();
      }

      request.onsuccess = () => {
        const result = request.result;
        resolve(Array.isArray(result) ? result : []);
      };

      request.onerror = () => reject(request.error);
    });
  }

  async addFolder(folder: Omit<Folder, 'id'>): Promise<number> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['folders'], 'readwrite');
      const store = transaction.objectStore('folders');
      const request = store.add(folder);

      request.onsuccess = () => {
        transaction.oncomplete = () => resolve(request.result as number);
        transaction.onerror = () => reject(transaction.error);
      };

      request.onerror = () => reject(request.error);
    });
  }

  // Collection operations
  async getAllCollections(): Promise<Collection[]> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['collections'], 'readonly');
      const store = transaction.objectStore('collections');
      const request = store.getAll();

      request.onsuccess = () => {
        const result = request.result;
        resolve(Array.isArray(result) ? result : []);
      };

      request.onerror = () => reject(request.error);
    });
  }

  async getCollection(id: number): Promise<Collection | undefined> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['collections'], 'readonly');
      const store = transaction.objectStore('collections');
      const request = store.get(id);

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => reject(request.error);
    });
  }

  async addCollection(collection: Omit<Collection, 'id'>): Promise<number> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['collections'], 'readwrite');
      const store = transaction.objectStore('collections');
      const request = store.add(collection);

      request.onsuccess = () => {
        transaction.oncomplete = () => resolve(request.result as number);
        transaction.onerror = () => reject(transaction.error);
      };

      request.onerror = () => reject(request.error);
    });
  }

  async updateCollection(id: number, updates: Partial<Collection>): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['collections'], 'readwrite');
      const store = transaction.objectStore('collections');
      const getRequest = store.get(id);

      getRequest.onsuccess = () => {
        const collection = getRequest.result;
        if (collection) {
          Object.assign(collection, updates, { updatedAt: new Date().toISOString() });
          const putRequest = store.put(collection);
          putRequest.onsuccess = () => {
            transaction.oncomplete = () => resolve();
            transaction.onerror = () => reject(transaction.error);
          };
          putRequest.onerror = () => reject(putRequest.error);
        } else {
          reject(new Error('Collection not found'));
        }
      };

      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  async deleteCollection(id: number): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(['collections'], 'readwrite');
      const store = transaction.objectStore('collections');
      const request = store.delete(id);

      request.onsuccess = () => {
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
      };

      request.onerror = () => reject(request.error);
    });
  }
}

// Singleton instance
export const mediaDB = new MediaDatabase();

