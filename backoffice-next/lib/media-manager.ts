/**
 * Media Manager for Next.js
 */

import { Media } from './database';

export class MediaManager {
  private mediaCache = new Map<number, Media>();

  async processFile(file: File, folderId: number | null = null): Promise<Omit<Media, 'id'>> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        const dataUrl = reader.result as string;
        // Create a temporary blob URL for immediate use
        const url = URL.createObjectURL(file);
        const uniqueId = Date.now() * 1000 + Math.floor(Math.random() * 1000);

        const media: Omit<Media, 'id'> = {
          name: file.name,
          type: file.type.startsWith('video/') ? 'video' : 'image',
          mimeType: file.type,
          size: file.size,
          url: url, // Temporary blob URL
          data: dataUrl, // Store base64 data to prevent URL expiration
          folderId: folderId,
          title: this.extractTitle(file.name),
          description: '',
          tags: [],
          visible: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        resolve(media);
      };

      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  extractTitle(filename: string): string {
    return filename.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
  }

  async processFiles(files: FileList | File[], folderId: number | null = null): Promise<Omit<Media, 'id'>[]> {
    const mediaItems: Omit<Media, 'id'>[] = [];
    for (const file of Array.from(files)) {
      if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
        const media = await this.processFile(file, folderId);
        mediaItems.push(media);
      }
    }
    return mediaItems;
  }

  extractYouTubeVideoId(url: string): string | null {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
      /youtube\.com\/watch\?.*v=([^&\n?#]+)/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }
    return null;
  }

  createYouTubeMedia(url: string, folderId: number | null = null): Omit<Media, 'id'> {
    const videoId = this.extractYouTubeVideoId(url);
    if (!videoId) {
      throw new Error('Invalid YouTube URL');
    }

    const embedUrl = `https://www.youtube.com/embed/${videoId}`;
    const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;

    return {
      name: `YouTube Video ${videoId}`,
      title: `YouTube Video ${videoId}`,
      type: 'video',
      mimeType: 'video/youtube',
      size: 0,
      url: embedUrl,
      thumbnailUrl: thumbnailUrl,
      youtubeId: videoId,
      youtubeUrl: url,
      folderId: folderId,
      description: '',
      tags: ['youtube'],
      visible: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  revokeURL(mediaId: number): void {
    const media = this.mediaCache.get(mediaId);
    if (media && media.url) {
      URL.revokeObjectURL(media.url);
      this.mediaCache.delete(mediaId);
    }
  }
}

export const mediaManager = new MediaManager();

