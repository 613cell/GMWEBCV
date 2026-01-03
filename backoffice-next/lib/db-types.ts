/**
 * Shared Type Definitions for Database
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
