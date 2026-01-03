/**
 * Server-side Database Service
 * Only imports better-sqlite3 on the server
 */

import type { Media, Folder, Collection } from './db-types';

// Dynamic import to ensure better-sqlite3 is only loaded server-side
let dbService: any = null;

async function getDbService() {
  if (dbService) return dbService;

  // Only import on server
  if (typeof window === 'undefined') {
    const dbModule = await import('./db');
    dbService = dbModule.dbService;
    return dbService;
  }

  throw new Error('Database service can only be used server-side');
}

export async function getMedia(folderId?: number | null): Promise<Media[]> {
  const service = await getDbService();
  return service.getAllMedia(folderId);
}

export async function addMedia(media: Omit<Media, 'id'>): Promise<number> {
  const service = await getDbService();
  return service.addMedia(media);
}

export async function updateMedia(id: number, updates: Partial<Media>): Promise<void> {
  const service = await getDbService();
  return service.updateMedia(id, updates);
}

export async function deleteMedia(id: number): Promise<void> {
  const service = await getDbService();
  return service.deleteMedia(id);
}

export async function getFolders(parentId?: number | null): Promise<Folder[]> {
  const service = await getDbService();
  return service.getAllFolders(parentId);
}

export async function addFolder(folder: Omit<Folder, 'id'>): Promise<number> {
  const service = await getDbService();
  return service.addFolder(folder);
}

export async function getCollections(): Promise<Collection[]> {
  const service = await getDbService();
  return service.getAllCollections();
}

export async function getCollection(id: number): Promise<Collection | null> {
  const service = await getDbService();
  return service.getCollection(id);
}

export async function addCollection(collection: Omit<Collection, 'id'>): Promise<number> {
  const service = await getDbService();
  return service.addCollection(collection);
}

export async function updateCollection(id: number, updates: Partial<Collection>): Promise<void> {
  const service = await getDbService();
  return service.updateCollection(id, updates);
}

export async function deleteCollection(id: number): Promise<void> {
  const service = await getDbService();
  return service.deleteCollection(id);
}
