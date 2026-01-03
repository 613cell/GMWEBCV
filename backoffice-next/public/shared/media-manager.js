/**
 * Media Manager
 * Handles media file operations and URL management
 */

class MediaManager {
    constructor() {
        this.mediaCache = new Map();
    }

    async processFile(file, folderId = null) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                const url = URL.createObjectURL(file);
                // Generate a unique numeric ID
                const uniqueId = Date.now() * 1000 + Math.floor(Math.random() * 1000);
                const media = {
                    id: uniqueId,
                    name: file.name,
                    type: file.type.startsWith('video/') ? 'video' : 
                          file.type.startsWith('image/') ? 'image' : 'unknown',
                    mimeType: file.type,
                    size: file.size,
                    url: url,
                    folderId: folderId,
                    title: this.extractTitle(file.name),
                    description: '',
                    tags: [],
                    visible: true,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                };

                this.mediaCache.set(media.id, media);
                resolve(media);
            };

            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    extractTitle(filename) {
        return filename.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
    }

    async processFiles(files, folderId = null) {
        const mediaItems = [];
        for (const file of Array.from(files)) {
            if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
                const media = await this.processFile(file, folderId);
                mediaItems.push(media);
            }
        }
        return mediaItems;
    }

    revokeURL(mediaId) {
        const media = this.mediaCache.get(mediaId);
        if (media && media.url) {
            URL.revokeObjectURL(media.url);
            this.mediaCache.delete(mediaId);
        }
    }

    getMediaURL(media) {
        if (media.url) {
            return media.url;
        }
        // If URL was revoked, try to recreate from blob if available
        return null;
    }

    async generateThumbnail(media) {
        if (media.type === 'image') {
            return media.url;
        }
        
        if (media.type === 'video') {
            return new Promise((resolve) => {
                const video = document.createElement('video');
                video.src = media.url;
                video.currentTime = 1;
                
                video.onloadeddata = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(video, 0, 0);
                    resolve(canvas.toDataURL());
                };
                
                video.onerror = () => resolve(null);
            });
        }
        
        return null;
    }
}

// Create and expose mediaManager globally
(function() {
    'use strict';
    const mediaManager = new MediaManager();
    
    // Make mediaManager available globally
    if (typeof window !== 'undefined') {
        window.mediaManager = mediaManager;
    } else if (typeof global !== 'undefined') {
        global.mediaManager = mediaManager;
    }
})();

