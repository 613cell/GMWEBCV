/**
 * SQLite Database Service
 * Stores media metadata in a local SQLite database file
 */

import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = path.join(process.cwd(), 'data', 'media_library.db');
const DATA_DIR = path.join(process.cwd(), 'data');
const MEDIA_DIR = path.join(DATA_DIR, 'media');
const THUMBNAILS_DIR = path.join(DATA_DIR, 'thumbnails');

// Ensure directories exist
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(MEDIA_DIR)) fs.mkdirSync(MEDIA_DIR, { recursive: true });
if (!fs.existsSync(THUMBNAILS_DIR)) fs.mkdirSync(THUMBNAILS_DIR, { recursive: true });

let db: Database.Database | null = null;

function getDatabase(): Database.Database {
  if (db) return db;

  db = new Database(DB_PATH);
  
  // Enable foreign keys
  db.pragma('foreign_keys = ON');

  // Create tables if they don't exist
  db.exec(`
    CREATE TABLE IF NOT EXISTS media (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('image', 'video')),
      mimeType TEXT NOT NULL,
      size INTEGER NOT NULL,
      filePath TEXT NOT NULL,
      thumbnailPath TEXT,
      url TEXT,
      youtubeId TEXT,
      youtubeUrl TEXT,
      folderId INTEGER,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      tags TEXT DEFAULT '[]',
      visible INTEGER DEFAULT 1,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY (folderId) REFERENCES folders(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS folders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      parentId INTEGER,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY (parentId) REFERENCES folders(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS collections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      mediaIds TEXT DEFAULT '[]',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_media_folderId ON media(folderId);
    CREATE INDEX IF NOT EXISTS idx_media_type ON media(type);
    CREATE INDEX IF NOT EXISTS idx_folders_parentId ON folders(parentId);
  `);

  return db;
}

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

export const dbService = {
  // Media operations
  addMedia(media: Omit<Media, 'id'>): number {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO media (name, type, mimeType, size, filePath, thumbnailPath, url, youtubeId, youtubeUrl, folderId, title, description, tags, visible, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      media.name,
      media.type,
      media.mimeType,
      media.size,
      media.filePath,
      media.thumbnailPath || null,
      media.url || null,
      media.youtubeId || null,
      media.youtubeUrl || null,
      media.folderId || null,
      media.title,
      media.description || '',
      JSON.stringify(media.tags || []),
      media.visible ? 1 : 0,
      media.createdAt,
      media.updatedAt
    );
    
    return result.lastInsertRowid as number;
  },

  getAllMedia(folderId?: number | null): Media[] {
    const db = getDatabase();
    let stmt;
    
    if (folderId !== undefined && folderId !== null) {
      stmt = db.prepare('SELECT * FROM media WHERE folderId = ? ORDER BY createdAt DESC');
      return stmt.all(folderId).map(parseMedia);
    } else {
      stmt = db.prepare('SELECT * FROM media ORDER BY createdAt DESC');
      return stmt.all().map(parseMedia);
    }
  },

  getMedia(id: number): Media | null {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM media WHERE id = ?');
    const result = stmt.get(id) as any;
    return result ? parseMedia(result) : null;
  },

  updateMedia(id: number, updates: Partial<Media>): void {
    const db = getDatabase();
    const fields: string[] = [];
    const values: any[] = [];
    
    Object.entries(updates).forEach(([key, value]) => {
      if (key === 'tags' && Array.isArray(value)) {
        fields.push(`${key} = ?`);
        values.push(JSON.stringify(value));
      } else if (key === 'visible') {
        fields.push(`${key} = ?`);
        values.push(value ? 1 : 0);
      } else if (key !== 'id') {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    });
    
    if (fields.length === 0) return;
    
    fields.push('updatedAt = ?');
    values.push(new Date().toISOString());
    values.push(id);
    
    const stmt = db.prepare(`UPDATE media SET ${fields.join(', ')} WHERE id = ?`);
    stmt.run(...values);
  },

  deleteMedia(id: number): void {
    const db = getDatabase();
    const media = this.getMedia(id);
    
    if (media) {
      // Delete file from disk
      if (media.filePath && fs.existsSync(media.filePath)) {
        fs.unlinkSync(media.filePath);
      }
      if (media.thumbnailPath && fs.existsSync(media.thumbnailPath)) {
        fs.unlinkSync(media.thumbnailPath);
      }
    }
    
    const stmt = db.prepare('DELETE FROM media WHERE id = ?');
    stmt.run(id);
  },

  // Folder operations
  addFolder(folder: Omit<Folder, 'id'>): number {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO folders (name, description, parentId, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      folder.name,
      folder.description || null,
      folder.parentId || null,
      folder.createdAt,
      folder.updatedAt
    );
    
    return result.lastInsertRowid as number;
  },

  getAllFolders(parentId?: number | null): Folder[] {
    const db = getDatabase();
    let stmt;
    
    if (parentId !== undefined && parentId !== null) {
      stmt = db.prepare('SELECT * FROM folders WHERE parentId = ? ORDER BY name ASC');
      return stmt.all(parentId).map(parseFolder);
    } else {
      stmt = db.prepare('SELECT * FROM folders ORDER BY name ASC');
      return stmt.all().map(parseFolder);
    }
  },

  // Collection operations
  addCollection(collection: Omit<Collection, 'id'>): number {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO collections (name, description, mediaIds, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      collection.name,
      collection.description || null,
      JSON.stringify(collection.mediaIds || []),
      collection.createdAt,
      collection.updatedAt
    );
    
    return result.lastInsertRowid as number;
  },

  getAllCollections(): Collection[] {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM collections ORDER BY createdAt DESC');
    return stmt.all().map(parseCollection);
  },

  getCollection(id: number): Collection | null {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM collections WHERE id = ?');
    const result = stmt.get(id) as any;
    return result ? parseCollection(result) : null;
  },

  updateCollection(id: number, updates: Partial<Collection>): void {
    const db = getDatabase();
    const fields: string[] = [];
    const values: any[] = [];
    
    Object.entries(updates).forEach(([key, value]) => {
      if (key === 'mediaIds' && Array.isArray(value)) {
        fields.push(`${key} = ?`);
        values.push(JSON.stringify(value));
      } else if (key !== 'id') {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    });
    
    if (fields.length === 0) return;
    
    fields.push('updatedAt = ?');
    values.push(new Date().toISOString());
    values.push(id);
    
    const stmt = db.prepare(`UPDATE collections SET ${fields.join(', ')} WHERE id = ?`);
    stmt.run(...values);
  },

  deleteCollection(id: number): void {
    const db = getDatabase();
    const stmt = db.prepare('DELETE FROM collections WHERE id = ?');
    stmt.run(id);
  },
};

// Helper functions to parse database results
function parseMedia(row: any): Media {
  return {
    ...row,
    tags: JSON.parse(row.tags || '[]'),
    visible: row.visible === 1,
  };
}

function parseFolder(row: any): Folder {
  return {
    ...row,
    description: row.description || null,
    parentId: row.parentId || null,
  };
}

function parseCollection(row: any): Collection {
  return {
    ...row,
    description: row.description || null,
    mediaIds: JSON.parse(row.mediaIds || '[]'),
  };
}

export { MEDIA_DIR, THUMBNAILS_DIR, DATA_DIR };
