/**
 * IndexedDB Database Manager
 * Handles all database operations for media library
 */

// Only declare MediaDatabase if it doesn't already exist (avoid duplicate declaration error)
(function() {
    'use strict';
    
    // Check if MediaDatabase already exists
    var win = (function() {
        try {
            return window;
        } catch(e) {
            try {
                return global;
            } catch(e2) {
                return this;
            }
        }
    })();
    
    if (win && win.MediaDatabase) {
        win.mediaDB = win.mediaDB || new win.MediaDatabase();
        return;
    }
    
    class MediaDatabase {
        constructor() {
            this.dbName = 'MediaLibraryDB';
            this.version = 1;
            this.db = null;
        }

        async init() {
            return new Promise((resolve, reject) => {
                const request = indexedDB.open(this.dbName, this.version);

                request.onerror = () => reject(request.error);
                request.onsuccess = () => {
                    this.db = request.result;
                    resolve(this.db);
                };

                request.onupgradeneeded = (event) => {
                    const db = event.target.result;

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

        // Helper method to ensure database is initialized
        async ensureInitialized() {
            if (!this.db) {
                await this.init();
            }
        }

        // Media operations
        async addMedia(media) {
            await this.ensureInitialized();
            return new Promise((resolve, reject) => {
                if (!this.db) {
                    reject(new Error('Database not initialized'));
                    return;
                }
                const transaction = this.db.transaction(['media'], 'readwrite');
                const store = transaction.objectStore('media');
                const request = store.add(media);
                
                request.onsuccess = () => {
                    // Wait for transaction to complete
                    transaction.oncomplete = () => resolve(request.result);
                    transaction.onerror = () => reject(transaction.error);
                };
                
                request.onerror = () => reject(request.error);
            });
        }

        async getMedia(id) {
            await this.ensureInitialized();
            return new Promise((resolve, reject) => {
                if (!this.db) {
                    reject(new Error('Database not initialized'));
                    return;
                }
                const transaction = this.db.transaction(['media'], 'readonly');
                const store = transaction.objectStore('media');
                const request = store.get(id);
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error);
            });
        }

        async getAllMedia(folderId = null) {
            await this.ensureInitialized();
            return new Promise((resolve, reject) => {
                if (!this.db) {
                    reject(new Error('Database not initialized'));
                    return;
                }
                const transaction = this.db.transaction(['media'], 'readonly');
                const store = transaction.objectStore('media');
                
                let request;
                if (folderId) {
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

        async updateMedia(id, updates) {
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

        async deleteMedia(id) {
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
                    if (media && media.url) {
                        URL.revokeObjectURL(media.url);
                    }
                    const deleteRequest = store.delete(id);
                    deleteRequest.onsuccess = () => {
                        transaction.oncomplete = () => resolve();
                        transaction.onerror = () => reject(transaction.error);
                    };
                    deleteRequest.onerror = () => reject(deleteRequest.error);
                };

                getRequest.onerror = () => reject(getRequest.error);
            });
        }

        // Folder operations
        async addFolder(folder) {
            return new Promise((resolve, reject) => {
                if (!this.db) {
                    reject(new Error('Database not initialized'));
                    return;
                }
                const transaction = this.db.transaction(['folders'], 'readwrite');
                const store = transaction.objectStore('folders');
                const request = store.add(folder);
                request.onsuccess = () => {
                    transaction.oncomplete = () => resolve(request.result);
                    transaction.onerror = () => reject(transaction.error);
                };
                request.onerror = () => reject(request.error);
            });
        }

        async getFolder(id) {
            return new Promise((resolve, reject) => {
                if (!this.db) {
                    reject(new Error('Database not initialized'));
                    return;
                }
                const transaction = this.db.transaction(['folders'], 'readonly');
                const store = transaction.objectStore('folders');
                const request = store.get(id);
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error);
            });
        }

        async getAllFolders(parentId = null) {
            return new Promise((resolve, reject) => {
                if (!this.db) {
                    reject(new Error('Database not initialized'));
                    return;
                }
                const transaction = this.db.transaction(['folders'], 'readonly');
                const store = transaction.objectStore('folders');
                
                let request;
                if (parentId !== null) {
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

        async updateFolder(id, updates) {
            return new Promise((resolve, reject) => {
                if (!this.db) {
                    reject(new Error('Database not initialized'));
                    return;
                }
                const transaction = this.db.transaction(['folders'], 'readwrite');
                const store = transaction.objectStore('folders');
                const getRequest = store.get(id);

                getRequest.onsuccess = () => {
                    const folder = getRequest.result;
                    if (folder) {
                        Object.assign(folder, updates, { updatedAt: new Date().toISOString() });
                        const putRequest = store.put(folder);
                        putRequest.onsuccess = () => {
                            transaction.oncomplete = () => resolve();
                            transaction.onerror = () => reject(transaction.error);
                        };
                        putRequest.onerror = () => reject(putRequest.error);
                    } else {
                        reject(new Error('Folder not found'));
                    }
                };

                getRequest.onerror = () => reject(getRequest.error);
            });
        }

        async deleteFolder(id) {
            return new Promise((resolve, reject) => {
                if (!this.db) {
                    reject(new Error('Database not initialized'));
                    return;
                }
                const transaction = this.db.transaction(['folders'], 'readwrite');
                const store = transaction.objectStore('folders');
                const request = store.delete(id);
                request.onsuccess = () => {
                    transaction.oncomplete = () => resolve();
                    transaction.onerror = () => reject(transaction.error);
                };
                request.onerror = () => reject(request.error);
            });
        }

        // Collection operations
        async addCollection(collection) {
            return new Promise((resolve, reject) => {
                if (!this.db) {
                    reject(new Error('Database not initialized'));
                    return;
                }
                const transaction = this.db.transaction(['collections'], 'readwrite');
                const store = transaction.objectStore('collections');
                const request = store.add(collection);
                request.onsuccess = () => {
                    transaction.oncomplete = () => resolve(request.result);
                    transaction.onerror = () => reject(transaction.error);
                };
                request.onerror = () => reject(request.error);
            });
        }

        async getAllCollections() {
            await this.ensureInitialized();
            return new Promise((resolve, reject) => {
                if (!this.db) {
                    reject(new Error('Database not initialized'));
                    return;
                }
                const transaction = this.db.transaction(['collections'], 'readonly');
                const store = transaction.objectStore('collections');
                const request = store.getAll();
                request.onsuccess = () => resolve(Array.isArray(request.result) ? request.result : []);
                request.onerror = () => reject(request.error);
            });
        }

        async getCollection(id) {
            await this.ensureInitialized();
            return new Promise((resolve, reject) => {
                if (!this.db) {
                    reject(new Error('Database not initialized'));
                    return;
                }
                const transaction = this.db.transaction(['collections'], 'readonly');
                const store = transaction.objectStore('collections');
                const request = store.get(id);
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error);
            });
        }

        async updateCollection(id, updates) {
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

        async deleteCollection(id) {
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

        // Search operations
        async searchMedia(query) {
            const allMedia = await this.getAllMedia();
            const lowerQuery = query.toLowerCase();
            
            return allMedia.filter(media => 
                media.title?.toLowerCase().includes(lowerQuery) ||
                media.description?.toLowerCase().includes(lowerQuery) ||
                media.tags?.some(tag => tag.toLowerCase().includes(lowerQuery))
            );
        }
    }
    
    // Make MediaDatabase available globally
    if (win) {
        win.MediaDatabase = MediaDatabase;
        win.mediaDB = new MediaDatabase();
    }
})();
