/**
 * Media Navigator
 * Handles navigation through media library
 */

class MediaNavigator {
    constructor() {
        this.currentPath = [];
        this.currentMedia = [];
        this.currentIndex = 0;
        this.grid = document.getElementById('media-grid');
        this.breadcrumb = document.getElementById('breadcrumb');
        this.initialized = false;
        
        console.log('🔧 MediaNavigator constructor called');
        console.log('🔧 Grid element:', this.grid ? 'found' : 'NOT FOUND');
        console.log('🔧 Breadcrumb element:', this.breadcrumb ? 'found' : 'NOT FOUND');
        
        // Wait for database to be initialized before loading
        this.waitForDatabase();
    }

    async waitForDatabase() {
        // Wait for mediaDB to be available and initialized
        let attempts = 0;
        const maxAttempts = 50; // 5 seconds max wait
        
        while (attempts < maxAttempts) {
            if (window.mediaDB && window.mediaDB.db) {
                // Database is initialized
                await this.init();
                return;
            }
            // Wait a bit and try again
            await new Promise(resolve => setTimeout(resolve, 100));
            attempts++;
        }
        
        // If database still not ready, try to initialize it
        if (window.mediaDB && typeof window.mediaDB.init === 'function') {
            try {
                await window.mediaDB.init();
                await this.init();
            } catch (error) {
                console.error('Failed to initialize database in MediaNavigator:', error);
                this.showError('Erreur d\'initialisation de la base de données');
            }
        } else {
            console.error('mediaDB not available');
            this.showError('Base de données non disponible');
        }
    }

    async init() {
        if (this.initialized) {
            console.log('⚠️ MediaNavigator already initialized, skipping...');
            return;
        }
        
        console.log('🚀 MediaNavigator.init() called');
        
        // Ensure grid element exists
        if (!this.grid) {
            console.log('⏳ Grid not found, waiting for DOM...');
            let attempts = 0;
            while (!this.grid && attempts < 50) {
                await new Promise(resolve => setTimeout(resolve, 100));
                this.grid = document.getElementById('media-grid');
                attempts++;
            }
            if (!this.grid) {
                console.error('❌ Grid element still not found after waiting');
                return;
            }
            console.log('✅ Grid found after waiting');
        }
        
        // Ensure database is initialized
        if (window.mediaDB && !window.mediaDB.db) {
            try {
                console.log('⏳ Initializing database...');
                await window.mediaDB.init();
                console.log('✅ Database initialized');
            } catch (error) {
                console.error('❌ Database init error in MediaNavigator:', error);
                this.showError('Erreur d\'initialisation de la base de données');
                return;
            }
        }
        
        this.initialized = true;
        console.log('✅ MediaNavigator marked as initialized');
        
        // Check if we should show collections first or media
        const showCollections = this.currentPath.length === 0;
        console.log('📋 Show collections?', showCollections);
        
        if (showCollections) {
            await this.loadCollections();
        } else {
            await this.loadMedia();
        }
        
        console.log('🎨 Calling render()...');
        this.render();
        console.log('✅ init() complete');
        
        // Notify that initialization is complete (for loading screen)
        if (window.frontendApp && typeof window.frontendApp.onMediaNavigatorReady === 'function') {
            window.frontendApp.onMediaNavigatorReady();
        }
    }
    
    showError(message) {
        if (this.grid) {
            this.grid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 5rem; color: var(--text-secondary);">
                    <p style="font-size: 3rem; margin-bottom: 1rem;">⚠️</p>
                    <p style="font-size: 1.5rem;">${message}</p>
                </div>
            `;
        }
    }

    async loadCollections() {
        try {
            console.log('📦 Starting loadCollections...');
            
            // Ensure database is initialized
            if (!window.mediaDB) {
                console.error('❌ window.mediaDB is not defined');
                throw new Error('Database not available');
            }
            
            if (!window.mediaDB.db) {
                console.log('⏳ Database not initialized, initializing...');
                if (typeof window.mediaDB.init === 'function') {
                    await window.mediaDB.init();
                    console.log('✅ Database initialized');
                } else {
                    throw new Error('Database init function not available');
                }
            }
            
            console.log('📦 Fetching collections from database...');
            const collections = await window.mediaDB.getAllCollections();
            console.log('📦 Collections loaded:', collections.length);
            console.log('📦 Collections data:', collections);
            
            // Convert collections to media-like objects for display
            this.currentMedia = collections.map(collection => ({
                id: `collection-${collection.id}`,
                type: 'collection',
                title: collection.name,
                description: collection.description || '',
                collectionId: collection.id,
                collection: collection
            }));
            this.currentIndex = 0;
            
            // If no collections, show message
            if (this.currentMedia.length === 0) {
                console.log('⚠️ No collections found in database');
                // Add a test collection for debugging
                console.log('🧪 Adding test collection for debugging...');
                this.currentMedia = [{
                    id: 'collection-test',
                    type: 'collection',
                    title: 'Collection Test',
                    description: 'Collection de test',
                    collectionId: 'test',
                    collection: { id: 'test', name: 'Collection Test', mediaIds: [] }
                }];
                console.log('✅ Test collection added');
            } else {
                console.log('✅ Collections converted to media objects:', this.currentMedia.length);
            }
        } catch (error) {
            console.error('❌ Error loading collections:', error);
            console.error('❌ Error stack:', error.stack);
            // If collections fail, fall back to media
            await this.loadMedia();
        }
    }

    async loadMedia(folderId = null, collectionId = null) {
        try {
            // Ensure database is initialized
            if (!window.mediaDB || !window.mediaDB.db) {
                if (window.mediaDB && typeof window.mediaDB.init === 'function') {
                    await window.mediaDB.init();
                } else {
                    throw new Error('Database not available');
                }
            }
            
            if (collectionId) {
                // Load media from a specific collection
                const collection = await window.mediaDB.getCollection(collectionId);
                if (collection && collection.mediaIds && collection.mediaIds.length > 0) {
                    const allMedia = await window.mediaDB.getAllMedia();
                    this.currentMedia = allMedia
                        .filter(media => collection.mediaIds.includes(media.id) && media.visible !== false);
                } else {
                    this.currentMedia = [];
                }
            } else {
                // Load all media or media from a folder
                const allMedia = await window.mediaDB.getAllMedia(folderId);
                // Filter only visible media
                this.currentMedia = allMedia.filter(media => media.visible !== false);
            }
            this.currentIndex = 0;
        } catch (error) {
            console.error('Error loading media:', error);
            this.currentMedia = [];
        }
    }

    render() {
        console.log('🎨 Rendering...', {
            currentMedia: this.currentMedia.length,
            currentPath: this.currentPath.length,
            grid: this.grid ? 'exists' : 'missing'
        });
        
        // Try to get grid element again if it doesn't exist
        if (!this.grid) {
            console.log('⚠️ Grid not found, trying to get it again...');
            this.grid = document.getElementById('media-grid');
            if (!this.grid) {
                console.error('❌ Grid element not found! ID: media-grid');
                console.error('❌ Available elements:', document.querySelectorAll('[id]'));
                // Try to create a fallback message
                const navView = document.getElementById('navigation-view');
                if (navView) {
                    const errorDiv = document.createElement('div');
                    errorDiv.style.cssText = 'position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: rgba(231, 76, 60, 0.9); color: white; padding: 2rem; border-radius: 12px; z-index: 10000;';
                    errorDiv.textContent = 'Erreur: Élément media-grid introuvable';
                    document.body.appendChild(errorDiv);
                }
                return;
            }
            console.log('✅ Grid found on retry');
        }
        
        this.grid.innerHTML = '';
        this.updateBreadcrumb();

        // Add back button if not at root - toujours créer le bouton dans le body
        if (this.currentPath.length > 0) {
            this.createBackButton();
        } else {
            // Supprimer le bouton si on est à la racine
            const oldButton = document.querySelector('.back-button-bubble');
            if (oldButton) {
                oldButton.remove();
            }
        }

        if (this.currentMedia.length === 0) {
            console.log('⚠️ No media to display, showing empty state');
            this.grid.innerHTML = `
                <div style="grid-column: 1 / -1; width: 100%; text-align: center; padding: 5rem; color: var(--text-secondary);">
                    <p style="font-size: 1.5rem; color: var(--text-primary);">No collections available</p>
                    <p style="margin-top: 1rem; font-size: 1rem; color: var(--text-secondary);">Use the backoffice to create collections</p>
                </div>
            `;
            console.log('✅ Empty state displayed');
            return;
        }

        // Don't create cards in grid - PS Vita cards are created separately
        console.log('✅ Render complete. PS Vita cards will be created separately.');
        
        // Create PS Vita cards - simple and clean
        setTimeout(() => {
            this.createPSVitaCards();
        }, 100);
    }
    
    createBackButton() {
        // Supprimer l'ancien bouton s'il existe
        const oldButton = document.querySelector('.back-button-bubble');
        if (oldButton) {
            oldButton.remove();
        }
        
        const backButton = document.createElement('div');
        backButton.className = 'back-button-bubble';
        backButton.style.cssText = `
            position: fixed !important;
            top: 30px !important;
            left: 30px !important;
            z-index: 1000 !important;
        `;
        
        const bubble = document.createElement('div');
        bubble.className = 'back-bubble';
        bubble.style.cssText = `
            width: 80px !important;
            height: 80px !important;
            border-radius: 50% !important;
            background: rgba(255, 255, 255, 0.3) !important;
            backdrop-filter: blur(20px) !important;
            border: 3px solid rgba(255, 255, 255, 0.5) !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            cursor: pointer !important;
            transition: all 0.3s !important;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1) !important;
        `;
        
        const xIcon = document.createElement('div');
        xIcon.style.cssText = 'font-size: 2rem; color: var(--text-primary); font-weight: bold;';
        xIcon.textContent = '×';
        
        bubble.appendChild(xIcon);
        backButton.appendChild(bubble);
        
        // Hover effect
        bubble.addEventListener('mouseenter', () => {
            bubble.style.transform = 'scale(1.1)';
            bubble.style.borderColor = 'rgba(231, 76, 60, 0.6)';
            bubble.style.boxShadow = '0 12px 40px rgba(231, 76, 60, 0.3)';
        });
        
        bubble.addEventListener('mouseleave', () => {
            bubble.style.transform = 'scale(1)';
            bubble.style.borderColor = 'rgba(255, 255, 255, 0.5)';
            bubble.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.1)';
        });
        
        bubble.addEventListener('click', () => {
            console.log('🔙 Click sur bouton retour');
            this.goBack();
        });
        
        // Ajouter au body directement pour être toujours visible
        document.body.appendChild(backButton);
        
        return backButton;
    }

    getCollectionIcon(name) {
        // Return empty string - no emojis in modern design
        return '';
    }

    async loadCollectionThumbnails(collectionId, container) {
        try {
            if (!window.mediaDB || !window.mediaDB.db) {
                // If database not ready, show placeholder
                this.createPlaceholderThumbnails(container);
                return;
            }

            // Get collection data
            const collection = await window.mediaDB.getCollection(collectionId);
            if (!collection || !collection.mediaIds || collection.mediaIds.length === 0) {
                // No media in collection, show placeholder
                this.createPlaceholderThumbnails(container);
                return;
            }

            // Get media items (limit to 4 for 2x2 grid)
            const allMedia = await window.mediaDB.getAllMedia();
            const collectionMedia = allMedia
                .filter(m => collection.mediaIds.includes(m.id) && m.visible !== false)
                .slice(0, 4);

            // Create thumbnail grid
            for (let i = 0; i < 4; i++) {
                const thumbnailCell = Utils.createElement('div', {
                    class: 'collection-thumbnail-cell',
                    style: 'width: 100%; height: 100%; overflow: hidden; background: rgba(255, 255, 255, 0.2); border-radius: 4px; position: relative;'
                });

                if (i < collectionMedia.length) {
                    const mediaItem = collectionMedia[i];
                    let thumbnailImg;

                    // Handle different media types
                    if (mediaItem.mimeType === 'video/youtube' || mediaItem.youtubeId) {
                        thumbnailImg = Utils.createElement('img', {
                            src: mediaItem.thumbnailUrl || `https://img.youtube.com/vi/${mediaItem.youtubeId}/maxresdefault.jpg`,
                            alt: mediaItem.title,
                            style: 'width: 100%; height: 100%; object-fit: cover; display: block;',
                            loading: 'lazy'
                        });
                        thumbnailImg.onerror = () => {
                            if (mediaItem.youtubeId) {
                                thumbnailImg.src = `https://img.youtube.com/vi/${mediaItem.youtubeId}/hqdefault.jpg`;
                            }
                        };
                    } else if (mediaItem.type === 'video') {
                        thumbnailImg = Utils.createElement('video', {
                            src: mediaItem.url,
                            muted: true,
                            preload: 'metadata',
                            style: 'width: 100%; height: 100%; object-fit: cover; display: block;'
                        });
                        thumbnailImg.addEventListener('loadedmetadata', () => {
                            thumbnailImg.currentTime = 0.1;
                        });
                    } else {
                        thumbnailImg = Utils.createElement('img', {
                            src: mediaItem.url,
                            alt: mediaItem.title,
                            style: 'width: 100%; height: 100%; object-fit: cover; display: block;',
                            loading: 'lazy'
                        });
                    }

                    thumbnailCell.appendChild(thumbnailImg);
                } else {
                    // Empty cell with subtle pattern
                    thumbnailCell.style.background = 'rgba(255, 255, 255, 0.1)';
                }

                container.appendChild(thumbnailCell);
            }
        } catch (error) {
            console.error('Error loading collection thumbnails:', error);
            this.createPlaceholderThumbnails(container);
        }
    }

    createPlaceholderThumbnails(container) {
        // Create 4 placeholder cells
        for (let i = 0; i < 4; i++) {
            const placeholderCell = Utils.createElement('div', {
                class: 'collection-thumbnail-placeholder',
                style: 'width: 100%; height: 100%; background: rgba(255, 255, 255, 0.15); border-radius: 4px; display: flex; align-items: center; justify-content: center;'
            });
            container.appendChild(placeholderCell);
        }
    }

    async loadCollectionThumbnailsForPSVita(collectionId, container, title) {
        try {
            if (!window.mediaDB || !window.mediaDB.db) {
                this.createPlaceholderThumbnails(container);
                // Add title overlay
                this.addTitleOverlayToPSVita(container, title);
                return;
            }

            const collection = await window.mediaDB.getCollection(collectionId);
            if (!collection || !collection.mediaIds || collection.mediaIds.length === 0) {
                this.createPlaceholderThumbnails(container);
                this.addTitleOverlayToPSVita(container, title);
                return;
            }

            const allMedia = await window.mediaDB.getAllMedia();
            const collectionMedia = allMedia
                .filter(m => collection.mediaIds.includes(m.id) && m.visible !== false)
                .slice(0, 4);

            // Create thumbnail grid
            for (let i = 0; i < 4; i++) {
                const thumbnailCell = document.createElement('div');
                thumbnailCell.style.cssText = 'width: 100%; height: 100%; overflow: hidden; background: rgba(255, 255, 255, 0.2); border-radius: 4px; position: relative;';

                if (i < collectionMedia.length) {
                    const mediaItem = collectionMedia[i];
                    let thumbnailImg;

                    if (mediaItem.mimeType === 'video/youtube' || mediaItem.youtubeId) {
                        thumbnailImg = document.createElement('img');
                        thumbnailImg.src = mediaItem.thumbnailUrl || `https://img.youtube.com/vi/${mediaItem.youtubeId}/maxresdefault.jpg`;
                        thumbnailImg.alt = mediaItem.title;
                        thumbnailImg.style.cssText = 'width: 100%; height: 100%; object-fit: cover; display: block;';
                        thumbnailImg.loading = 'lazy';
                        thumbnailImg.onerror = () => {
                            if (mediaItem.youtubeId) {
                                thumbnailImg.src = `https://img.youtube.com/vi/${mediaItem.youtubeId}/hqdefault.jpg`;
                            }
                        };
                    } else if (mediaItem.type === 'video') {
                        thumbnailImg = document.createElement('video');
                        thumbnailImg.src = mediaItem.url;
                        thumbnailImg.muted = true;
                        thumbnailImg.preload = 'metadata';
                        thumbnailImg.style.cssText = 'width: 100%; height: 100%; object-fit: cover; display: block;';
                        thumbnailImg.addEventListener('loadedmetadata', () => {
                            thumbnailImg.currentTime = 0.1;
                        });
                    } else {
                        thumbnailImg = document.createElement('img');
                        thumbnailImg.src = mediaItem.url;
                        thumbnailImg.alt = mediaItem.title;
                        thumbnailImg.style.cssText = 'width: 100%; height: 100%; object-fit: cover; display: block;';
                        thumbnailImg.loading = 'lazy';
                    }

                    thumbnailCell.appendChild(thumbnailImg);
                } else {
                    thumbnailCell.style.background = 'rgba(255, 255, 255, 0.1)';
                }

                container.appendChild(thumbnailCell);
            }

            // Add title overlay
            this.addTitleOverlayToPSVita(container, title);
        } catch (error) {
            console.error('Error loading PS Vita collection thumbnails:', error);
            this.createPlaceholderThumbnails(container);
            this.addTitleOverlayToPSVita(container, title);
        }
    }

    addTitleOverlayToPSVita(container, title) {
        const titleOverlay = document.createElement('div');
        titleOverlay.style.cssText = `
            position: absolute;
            bottom: 0;
            left: 0;
            right: 0;
            background: linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.4) 50%, transparent 100%);
            padding: 0.5rem 0.75rem;
            text-align: center;
            border-radius: 0 0 50% 50%;
        `;
        
        const titleText = document.createElement('div');
        titleText.style.cssText = `
            font-size: 0.75rem;
            font-weight: 700;
            color: white;
            text-shadow: 0 1px 3px rgba(0,0,0,0.5);
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        `;
        titleText.textContent = title;
        
        titleOverlay.appendChild(titleText);
        container.appendChild(titleOverlay);
    }

    createMediaCard(media, index) {
        const card = Utils.createElement('div', { 
            class: 'media-card',
            'data-index': index,
            'data-media-id': media.id
        });
        
        // Force visibility with inline styles
        card.style.cssText += `
            position: relative !important;
            display: flex !important;
            visibility: visible !important;
            opacity: 1 !important;
            z-index: 1 !important;
        `;

        let thumbnail;
        
        // Handle collections - create thumbnail grid from collection media
        if (media.type === 'collection') {
            // Create a container for the thumbnail grid
            const thumbnailGrid = Utils.createElement('div', {
                class: 'collection-thumbnail-grid',
                style: 'width: 100%; height: 100%; display: grid; grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(2, 1fr); gap: 2px; padding: 4px; border-radius: 50%; overflow: hidden; position: relative;'
            });
            
            // Load collection media to show thumbnails
            this.loadCollectionThumbnails(media.collectionId, thumbnailGrid);
            
            // Add title overlay at the bottom
            const titleOverlay = Utils.createElement('div', {
                class: 'collection-title-overlay',
                style: 'position: absolute; bottom: 0; left: 0; right: 0; background: linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.4) 50%, transparent 100%); padding: 0.5rem 0.75rem; text-align: center;'
            });
            
            const titleText = Utils.createElement('div', {
                class: 'collection-title-text',
                style: 'font-size: 0.75rem; font-weight: 700; color: white; text-shadow: 0 1px 3px rgba(0,0,0,0.5); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;'
            }, media.title || media.name);
            
            titleOverlay.appendChild(titleText);
            thumbnailGrid.appendChild(titleOverlay);
            thumbnail = thumbnailGrid;
        }
        // Handle YouTube videos
        else if (media.mimeType === 'video/youtube' || media.youtubeId) {
            thumbnail = Utils.createElement('img', {
                class: 'media-card-thumbnail',
                src: media.thumbnailUrl || `https://img.youtube.com/vi/${media.youtubeId}/maxresdefault.jpg`,
                alt: media.title || media.name,
                loading: 'lazy'
            });
            thumbnail.onerror = () => {
                thumbnail.src = `https://img.youtube.com/vi/${media.youtubeId}/hqdefault.jpg`;
            };
        } else if (media.type === 'video') {
            thumbnail = Utils.createElement('video', {
                class: 'media-card-thumbnail',
                src: media.url,
                muted: true,
                preload: 'metadata',
                style: 'border-radius: 50%; object-fit: cover;'
            });
            thumbnail.addEventListener('loadedmetadata', () => {
                thumbnail.currentTime = 0.1;
            });
        } else {
            thumbnail = Utils.createElement('img', {
                class: 'media-card-thumbnail',
                src: media.url,
                alt: media.title || media.name,
                loading: 'lazy',
                style: 'border-radius: 50%; object-fit: cover;'
            });
        }

        const overlay = Utils.createElement('div', { class: 'media-card-overlay' });
        const title = Utils.createElement('div', { class: 'media-card-title' }, 
            media.title || media.name);
        const meta = Utils.createElement('div', { class: 'media-card-meta' });
        
        if (media.type === 'collection') {
            const mediaCount = media.collection?.mediaIds?.length || 0;
            meta.innerHTML = `
                <span>Collection</span>
                <span>${mediaCount} média${mediaCount > 1 ? 'x' : ''}</span>
            `;
        } else {
            const typeIcon = media.mimeType === 'video/youtube' ? 'YouTube' : 
                            media.type === 'video' ? 'Video' : 'Image';
            meta.innerHTML = `
                <span>${typeIcon}</span>
                <span>${Utils.formatDate(media.createdAt)}</span>
            `;
        }

        overlay.appendChild(title);
        overlay.appendChild(meta);
        card.appendChild(thumbnail);
        card.appendChild(overlay);

        card.addEventListener('click', () => {
            if (media.type === 'collection') {
                // Navigate to collection
                this.navigateToCollection(media.collectionId);
            } else if (window.mediaViewer) {
                window.mediaViewer.open(media);
            }
        });

        return card;
    }

    updateBreadcrumb() {
        if (!this.breadcrumb) return;
        
        this.breadcrumb.innerHTML = '';
        
        // Only show breadcrumb if not at root
        if (this.currentPath.length > 0) {
            this.breadcrumb.style.display = 'flex';
        const home = Utils.createElement('span', { 
                class: 'breadcrumb-item',
                style: 'cursor: pointer; padding: 0.5rem 1rem; border-radius: 8px; transition: all 0.3s;'
            }, 'Home');
        home.addEventListener('click', () => this.goToRoot());
            home.addEventListener('mouseenter', () => {
                home.style.background = 'rgba(74, 155, 127, 0.2)';
            });
            home.addEventListener('mouseleave', () => {
                home.style.background = 'transparent';
            });
        this.breadcrumb.appendChild(home);
        } else {
            // Hide breadcrumb at root
            this.breadcrumb.style.display = 'none';
        }
    }

    goToRoot() {
        this.currentPath = [];
        this.loadCollections().then(() => this.render());
    }

    navigateToFolder(folderId) {
        this.currentPath.push({ type: 'folder', id: folderId });
        this.loadMedia(folderId).then(() => this.render());
    }

    navigateToCollection(collectionId) {
        console.log('🎯 Navigation vers collection:', collectionId);
        if (!collectionId) {
            console.error('❌ Collection ID manquant');
            return;
        }
        
        this.currentPath.push({ type: 'collection', id: collectionId });
        this.loadMedia(null, collectionId).then(() => {
            console.log('✅ Médias chargés pour la collection:', this.currentMedia.length);
            this.render();
            // Re-créer les cartes PS Vita après le render
            setTimeout(() => {
                this.createPSVitaCards();
            }, 200);
        }).catch(error => {
            console.error('❌ Erreur lors de la navigation:', error);
        });
    }

    createPSVitaCards() {
        // Cette fonction crée les cartes directement dans le body
        // Elle sera appelée depuis le setTimeout du render()
        const collections = this.currentMedia.filter(m => m.type === 'collection');
        
        if (collections.length === 0) {
            // Si on est dans une collection, afficher les médias
            const mediaItems = this.currentMedia.filter(m => m.type !== 'collection');
            if (mediaItems.length > 0) {
                this.createPSVitaMediaCards(mediaItems);
            }
        } else {
            // Afficher les collections
            this.createPSVitaCollectionCards(collections);
        }
    }

    createPSVitaCollectionCards(collections) {
        // Supprimer les anciennes cartes
        const oldCards = document.querySelectorAll('.ps-vita-card');
        oldCards.forEach(card => card.remove());
        
        // Réinitialiser le tableau et l'index
        if (window.psVitaCards) {
            window.psVitaCards = [];
        }
        this.currentIndex = 0;
        
        console.log('🎮 Création de', collections.length, 'cartes PS Vita (collections)');
        
        if (collections.length === 0) {
            // Show message if no collections
            const emptyMessage = document.createElement('div');
            emptyMessage.style.cssText = `
                position: fixed !important;
                top: 50% !important;
                left: 50% !important;
                transform: translate(-50%, -50%) !important;
                text-align: center !important;
                z-index: 100 !important;
                color: var(--text-primary) !important;
                background: rgba(255, 255, 255, 0.6) !important;
                backdrop-filter: blur(20px) !important;
                padding: 3rem 4rem !important;
                border-radius: 30px !important;
                box-shadow: 0 12px 48px rgba(0, 0, 0, 0.12) !important;
            `;
            emptyMessage.innerHTML = `
                <p style="font-size: 1.5rem; margin-bottom: 1rem; font-weight: 600;">Aucune collection disponible</p>
                <p style="font-size: 1rem; color: var(--text-secondary);">Utilisez le backoffice pour créer des collections</p>
            `;
            document.body.appendChild(emptyMessage);
            return;
        }
        
        if (collections.length > 0) {
            const cols = Math.min(3, collections.length);
            const rows = Math.ceil(collections.length / cols);
            const cardSize = 200;
            const gap = 48;
            const startX = (window.innerWidth - (cols * cardSize + (cols - 1) * gap)) / 2;
            const startY = (window.innerHeight - (rows * cardSize + (rows - 1) * gap)) / 2;
            
            collections.forEach((media, index) => {
                const col = index % cols;
                const row = Math.floor(index / cols);
                
                const card = document.createElement('div');
                card.className = 'ps-vita-card media-card'; // Ajouter media-card pour la détection de gestes
                card.dataset.collectionId = media.collectionId;
                card.dataset.index = index;
                card.style.cssText = `
                    position: fixed !important;
                    top: ${startY + row * (cardSize + gap)}px !important;
                    left: ${startX + col * (cardSize + gap)}px !important;
                    width: ${cardSize}px !important;
                    height: ${cardSize}px !important;
                    background: rgba(255, 255, 255, 0.25) !important;
                    backdrop-filter: blur(40px) !important;
                    border-radius: 50% !important;
                    border: 3px solid rgba(255, 255, 255, 0.5) !important;
                    z-index: 1000 !important;
                    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15), 
                                0 0 0 1px rgba(255, 255, 255, 0.3) inset !important;
                    cursor: pointer !important;
                    display: flex !important;
                    flex-direction: column !important;
                    align-items: center !important;
                    justify-content: center !important;
                    pointer-events: auto !important;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
                    gap: 0.75rem !important;
                `;
                
                // Create thumbnail grid for PS Vita cards
                const thumbnailGrid = document.createElement('div');
                thumbnailGrid.style.cssText = `
                    width: 100%;
                    height: 100%;
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    grid-template-rows: repeat(2, 1fr);
                    gap: 2px;
                    padding: 4px;
                    border-radius: 50%;
                    overflow: hidden;
                    position: relative;
                `;
                
                // Load thumbnails asynchronously
                this.loadCollectionThumbnailsForPSVita(media.collectionId, thumbnailGrid, media.title || media.name);
                
                card.appendChild(thumbnailGrid);
                
                // Hover effect style PS Vita
                card.addEventListener('mouseenter', () => {
                    if (!card.classList.contains('selected')) {
                        card.style.transform = 'scale(1.1) translateY(-8px)';
                        card.style.borderColor = 'rgba(255, 255, 255, 0.8)';
                        card.style.background = 'rgba(255, 255, 255, 0.35)';
                        card.style.boxShadow = '0 16px 48px rgba(0, 0, 0, 0.2), 0 0 0 2px rgba(255, 255, 255, 0.4) inset';
                    }
                });
                
                card.addEventListener('mouseleave', () => {
                    if (!card.classList.contains('selected')) {
                        card.style.transform = 'scale(1) translateY(0)';
                        card.style.borderColor = 'rgba(255, 255, 255, 0.5)';
                        card.style.background = 'rgba(255, 255, 255, 0.25)';
                        card.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(255, 255, 255, 0.3) inset';
                    }
                });
                
                // Click handler
                card.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    
                    // Update selected state
                    card.classList.add('selected');
                    card.style.transform = 'scale(1.15) translateY(-12px)';
                    card.style.borderColor = 'rgba(74, 155, 127, 0.9)';
                    card.style.background = 'rgba(255, 255, 255, 0.4)';
                    card.style.boxShadow = '0 20px 60px rgba(74, 155, 127, 0.4), 0 0 0 3px rgba(74, 155, 127, 0.3) inset';
                    
                    console.log('🖱️ Click sur collection:', media.collectionId);
                    this.navigateToCollection(media.collectionId);
                });
                
                // Store reference for navigation
                if (!window.psVitaCards) {
                    window.psVitaCards = [];
                }
                window.psVitaCards.push(card);
                
                // Append to body and ensure visibility
                document.body.appendChild(card);
                console.log(`✅ PS Vita card "${media.title || media.name}" created and appended to body`);
            });
        }
    }

    createPSVitaMediaCards(mediaItems) {
        // Pour afficher les médias d'une collection (à implémenter si nécessaire)
        console.log('📹 Affichage de', mediaItems.length, 'médias');
    }

    navigateNext() {
        if (this.currentMedia.length === 0) return;
        
        // Chercher les cartes PS Vita d'abord, sinon les cartes du grid
        let cards = [];
        if (window.psVitaCards && window.psVitaCards.length > 0) {
            cards = window.psVitaCards;
        } else {
            cards = Array.from(document.querySelectorAll('.ps-vita-card, .media-card'));
        }
        
        if (cards.length === 0) return;
        
        this.currentIndex = (this.currentIndex + 1) % cards.length;
        const nextCard = cards[this.currentIndex];
        
        if (nextCard) {
            // Deselect all
            cards.forEach(c => {
                c.classList.remove('selected');
                if (c.classList.contains('ps-vita-card')) {
                    c.style.transform = 'scale(1) translateY(0)';
                    c.style.borderColor = 'rgba(255, 255, 255, 0.5)';
                    c.style.background = 'rgba(255, 255, 255, 0.25)';
                }
            });
            
            // Select next
            nextCard.classList.add('selected');
            if (nextCard.classList.contains('ps-vita-card')) {
                nextCard.style.transform = 'scale(1.15) translateY(-12px)';
                nextCard.style.borderColor = 'rgba(74, 155, 127, 0.9)';
                nextCard.style.background = 'rgba(255, 255, 255, 0.4)';
                nextCard.style.boxShadow = '0 20px 60px rgba(74, 155, 127, 0.4), 0 0 0 3px rgba(74, 155, 127, 0.3) inset';
            }
            
            console.log('➡️ Navigation vers:', nextCard.dataset.collectionId || nextCard.textContent);
        }
    }

    navigatePrevious() {
        if (this.currentMedia.length === 0) return;
        
        // Chercher les cartes PS Vita d'abord, sinon les cartes du grid
        let cards = [];
        if (window.psVitaCards && window.psVitaCards.length > 0) {
            cards = window.psVitaCards;
        } else {
            cards = Array.from(document.querySelectorAll('.ps-vita-card, .media-card'));
        }
        
        if (cards.length === 0) return;
        
        this.currentIndex = (this.currentIndex - 1 + cards.length) % cards.length;
        const prevCard = cards[this.currentIndex];
        
        if (prevCard) {
            // Deselect all
            cards.forEach(c => {
                c.classList.remove('selected');
                if (c.classList.contains('ps-vita-card')) {
                    c.style.transform = 'scale(1) translateY(0)';
                    c.style.borderColor = 'rgba(255, 255, 255, 0.5)';
                    c.style.background = 'rgba(255, 255, 255, 0.25)';
                }
            });
            
            // Select previous
            prevCard.classList.add('selected');
            if (prevCard.classList.contains('ps-vita-card')) {
                prevCard.style.transform = 'scale(1.15) translateY(-12px)';
                prevCard.style.borderColor = 'rgba(74, 155, 127, 0.9)';
                prevCard.style.background = 'rgba(255, 255, 255, 0.4)';
                prevCard.style.boxShadow = '0 20px 60px rgba(74, 155, 127, 0.4), 0 0 0 3px rgba(74, 155, 127, 0.3) inset';
            }
            
            console.log('⬅️ Navigation vers:', prevCard.dataset.collectionId || prevCard.textContent);
        }
    }

    goBack() {
        if (window.mediaViewer && window.mediaViewer.isOpen()) {
            window.mediaViewer.close();
        } else if (this.currentPath.length > 0) {
            this.currentPath.pop();
            if (this.currentPath.length === 0) {
                // Back to collections
                this.loadCollections().then(() => {
                    this.render();
                    setTimeout(() => {
                        this.createPSVitaCards();
                    }, 200);
                });
            } else {
                const lastPath = this.currentPath[this.currentPath.length - 1];
                if (lastPath.type === 'collection') {
                    this.loadMedia(null, lastPath.id).then(() => {
                        this.render();
                        setTimeout(() => {
                            this.createPSVitaCards();
                        }, 200);
                    });
                } else {
                    this.loadMedia(lastPath.id).then(() => {
                        this.render();
                        setTimeout(() => {
                            this.createPSVitaCards();
                        }, 200);
                    });
                }
            }
        }
    }
}

// Initialize - delay to ensure database is loaded first
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        // Wait a bit for database script to load
        setTimeout(() => {
        window.mediaNavigator = new MediaNavigator();
        }, 100);
    });
} else {
    // Wait a bit for database script to load
    setTimeout(() => {
    window.mediaNavigator = new MediaNavigator();
    }, 100);
}

