/**
 * Media Viewer
 * Handles fullscreen media viewing
 */

class MediaViewer {
    constructor() {
        this.viewer = document.getElementById('media-viewer');
        this.content = document.getElementById('viewer-content');
        this.closeBtn = document.getElementById('close-viewer-btn');
        this.currentMedia = null;
        this.init();
    }

    init() {
        this.closeBtn.addEventListener('click', () => this.close());
        
        // Close on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen()) {
                this.close();
            }
        });
    }

    open(media) {
        this.currentMedia = media;
        this.content.innerHTML = '';

        // Handle YouTube videos
        if (media.mimeType === 'video/youtube' || media.youtubeId) {
            const iframe = (typeof Utils !== 'undefined' && Utils.createElement)
                ? Utils.createElement('iframe', {
                    src: media.url,
                    width: '100%',
                    height: '100%',
                    frameborder: '0',
                    allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture',
                    allowfullscreen: true,
                    style: 'min-height: 500px; border-radius: 12px;'
                })
                : (() => {
                    const i = document.createElement('iframe');
                    i.src = media.url;
                    i.width = '100%';
                    i.height = '100%';
                    i.setAttribute('frameborder', '0');
                    i.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
                    i.setAttribute('allowfullscreen', 'true');
                    i.style.minHeight = '500px';
                    i.style.borderRadius = '12px';
                    return i;
                })();
            this.content.appendChild(iframe);
        } else if (media.type === 'video') {
            const autoPlay = (typeof Config !== 'undefined' && Config.ui && Config.ui.autoPlayVideos !== undefined)
                ? Config.ui.autoPlayVideos
                : true;
            const video = (typeof Utils !== 'undefined' && Utils.createElement)
                ? Utils.createElement('video', {
                    src: media.url,
                    controls: true,
                    autoplay: autoPlay
                })
                : (() => {
                    const v = document.createElement('video');
                    v.src = media.url;
                    v.controls = true;
                    if (autoPlay) v.autoplay = true;
                    return v;
                })();
            this.content.appendChild(video);
        } else {
            const img = (typeof Utils !== 'undefined' && Utils.createElement)
                ? Utils.createElement('img', {
                    src: media.url,
                    alt: media.title || media.name
                })
                : (() => {
                    const i = document.createElement('img');
                    i.src = media.url;
                    i.alt = media.title || media.name;
                    return i;
                })();
            this.content.appendChild(img);
        }

        // Hide navigation view and show viewer
        document.getElementById('navigation-view').classList.remove('active');
        this.viewer.classList.add('active');

        // Prevent body scroll
        document.body.style.overflow = 'hidden';
    }

    close() {
        // Stop video if playing
        const video = this.content.querySelector('video');
        if (video) {
            video.pause();
            video.currentTime = 0;
        }

        // Show navigation view and hide viewer
        this.viewer.classList.remove('active');
        document.getElementById('navigation-view').classList.add('active');

        // Restore body scroll
        document.body.style.overflow = '';

        this.currentMedia = null;
    }

    isOpen() {
        return this.viewer.classList.contains('active');
    }
}

// Initialize
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.mediaViewer = new MediaViewer();
    });
} else {
    window.mediaViewer = new MediaViewer();
}

