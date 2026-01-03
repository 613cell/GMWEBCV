/**
 * Server-side Media Manager
 * Handles file operations and API calls
 */

export class MediaManagerServer {
  async uploadFile(file: File, folderId: number | null = null): Promise<{ id: number; url: string }> {
    const formData = new FormData();
    formData.append('file', file);
    if (folderId !== null) {
      formData.append('folderId', folderId.toString());
    }

    const response = await fetch('/api/media/upload', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Upload failed');
    }

    const result = await response.json();
    return {
      id: result.media.id,
      url: result.url,
    };
  }

  async uploadFiles(files: FileList | File[], folderId: number | null = null): Promise<Array<{ id: number; url: string }>> {
    const uploads: Array<{ id: number; url: string }> = [];
    
    for (const file of Array.from(files)) {
      if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
        const result = await this.uploadFile(file, folderId);
        uploads.push(result);
      }
    }
    
    return uploads;
  }

  extractTitle(filename: string): string {
    return filename.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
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

  async createYouTubeMedia(url: string, folderId: number | null = null): Promise<number> {
    const videoId = this.extractYouTubeVideoId(url);
    if (!videoId) {
      throw new Error('Invalid YouTube URL');
    }

    const embedUrl = `https://www.youtube.com/embed/${videoId}`;
    const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;

    const media = {
      name: `YouTube Video ${videoId}`,
      title: `YouTube Video ${videoId}`,
      type: 'video' as const,
      mimeType: 'video/youtube',
      size: 0,
      filePath: '',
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

    const response = await fetch('/api/media', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(media),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create YouTube media');
    }

    const result = await response.json();
    return result.id;
  }
}

export const mediaManagerServer = new MediaManagerServer();
