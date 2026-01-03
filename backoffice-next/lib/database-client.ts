/**
 * Client-side Database Service
 * Uses API routes to interact with SQLite database
 */

export interface Media {
  id: number;
  name: string;
  type: 'image' | 'video';
  mimeType: string;
  size: number;
  filePath: string;
  thumbnailPath?: string | null;
  url?: string | null;
  youtubeId?: string | null;
  youtubeUrl?: string | null;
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
  description?: string | null;
  parentId?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface Collection {
  id: number;
  name: string;
  description?: string | null;
  mediaIds: number[];
  createdAt: string;
  updatedAt: string;
}

class MediaDatabaseClient {
  async getAllMedia(folderId?: number | null): Promise<Media[]> {
    const url = folderId !== undefined && folderId !== null
      ? `/api/media?folderId=${folderId}`
      : '/api/media';
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Failed to fetch media');
    }
    return response.json();
  }

  async getMedia(id: number): Promise<Media | null> {
    const response = await fetch(`/api/media?id=${id}`);
    if (!response.ok) {
      return null;
    }
    return response.json();
  }

  async addMedia(media: Omit<Media, 'id'>): Promise<number> {
    const response = await fetch('/api/media', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(media),
    });
    
    if (!response.ok) {
      throw new Error('Failed to add media');
    }
    
    const result = await response.json();
    return result.id;
  }

  async updateMedia(id: number, updates: Partial<Media>): Promise<void> {
    const response = await fetch('/api/media', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...updates }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to update media');
    }
  }

  async deleteMedia(id: number): Promise<void> {
    const response = await fetch(`/api/media?id=${id}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      throw new Error('Failed to delete media');
    }
  }

  async getAllFolders(parentId?: number | null): Promise<Folder[]> {
    const url = parentId !== undefined && parentId !== null
      ? `/api/folders?parentId=${parentId}`
      : '/api/folders';
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Failed to fetch folders');
    }
    return response.json();
  }

  async addFolder(folder: Omit<Folder, 'id'>): Promise<number> {
    const response = await fetch('/api/folders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(folder),
    });
    
    if (!response.ok) {
      throw new Error('Failed to add folder');
    }
    
    const result = await response.json();
    return result.id;
  }

  async getAllCollections(): Promise<Collection[]> {
    const response = await fetch('/api/collections');
    if (!response.ok) {
      throw new Error('Failed to fetch collections');
    }
    return response.json();
  }

  async getCollection(id: number): Promise<Collection | null> {
    const collections = await this.getAllCollections();
    return collections.find(c => c.id === id) || null;
  }

  async addCollection(collection: Omit<Collection, 'id'>): Promise<number> {
    const response = await fetch('/api/collections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(collection),
    });
    
    if (!response.ok) {
      throw new Error('Failed to add collection');
    }
    
    const result = await response.json();
    return result.id;
  }

  async updateCollection(id: number, updates: Partial<Collection>): Promise<void> {
    const response = await fetch('/api/collections', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...updates }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to update collection');
    }
  }

  async deleteCollection(id: number): Promise<void> {
    const response = await fetch(`/api/collections?id=${id}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      throw new Error('Failed to delete collection');
    }
  }
}

export const mediaDB = new MediaDatabaseClient();
