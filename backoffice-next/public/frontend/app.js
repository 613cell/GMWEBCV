/**
 * Frontend Main Application
 */

class FrontendApp {
    constructor() {
        this.init();
    }

    async init() {
        // Wait for mediaDB to be available
        let attempts = 0;
        while (!window.mediaDB && attempts < 50) {
            await new Promise(resolve => setTimeout(resolve, 100));
            attempts++;
        }
        
        if (!window.mediaDB) {
            console.error('mediaDB not available after waiting');
            this.showError('Base de données non disponible');
            return;
        }
        
        // Initialize database
        try {
            if (!window.mediaDB.db) {
                await window.mediaDB.init();
            }
            console.log('Database initialized');
        } catch (error) {
            console.error('Database initialization error:', error);
            this.showError('Erreur lors de l\'initialisation de la base de données');
            return;
        }

        // Wait for MediaNavigator and initialize
        const initializeUI = async () => {
            // Wait for MediaNavigator to be available
            let attempts = 0;
            while (!window.mediaNavigator && attempts < 50) {
                await new Promise(resolve => setTimeout(resolve, 100));
                attempts++;
            }
            
            if (!window.mediaNavigator) {
                console.error('❌ MediaNavigator not available');
                this.hideLoadingScreen();
                return;
            }
            
            // Initialize MediaNavigator
            try {
                console.log('🚀 Initializing MediaNavigator...');
                await window.mediaNavigator.init();
                console.log('✅ MediaNavigator initialized');
                
                // Hide loading screen after successful initialization
                // Wait for PS Vita cards to be created
                setTimeout(() => {
                    this.hideLoadingScreen();
                    // Verify cards are visible
                    const cards = document.querySelectorAll('.ps-vita-card');
                    console.log(`✅ Loading screen hidden. Found ${cards.length} PS Vita cards`);
                    if (cards.length > 0) {
                        cards.forEach((card, i) => {
                            const rect = card.getBoundingClientRect();
                            console.log(`Card ${i + 1}:`, {
                                visible: rect.width > 0 && rect.height > 0,
                                top: rect.top,
                                left: rect.left,
                                zIndex: window.getComputedStyle(card).zIndex
                            });
                        });
                    }
                }, 800);
            } catch (error) {
                console.error('❌ Error initializing MediaNavigator:', error);
                this.hideLoadingScreen();
            }
        };
        
        // Start initialization after a short delay
        setTimeout(initializeUI, 500);
        
        // Setup keyboard navigation
        this.setupKeyboardNavigation();
    }

    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.classList.add('hidden');
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 500);
        }
        
        // Ensure navigation view is visible
        const navView = document.getElementById('navigation-view');
        if (navView) {
            navView.classList.add('active');
        }
    }

    onMediaNavigatorReady() {
        // Called when MediaNavigator finishes initialization
        this.hideLoadingScreen();
    }

    setupKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            if (Config.navigation.enableKeyboard) {
                switch(e.key) {
                    case 'ArrowRight':
                        if (window.mediaNavigator) {
                            window.mediaNavigator.navigateNext();
                        }
                        break;
                    case 'ArrowLeft':
                        if (window.mediaNavigator) {
                            window.mediaNavigator.navigatePrevious();
                        }
                        break;
                    case 'Enter':
                        const selected = document.querySelector('.media-card.selected');
                        if (selected) {
                            selected.click();
                        }
                        break;
                    case 'Escape':
                        if (window.mediaViewer) {
                            window.mediaViewer.close();
                        } else if (window.mediaNavigator) {
                            window.mediaNavigator.goBack();
                        }
                        break;
                }
            }
        });
    }

    showError(message) {
        const errorDiv = Utils.createElement('div', {
            style: `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: rgba(231, 76, 60, 0.9);
                color: white;
                padding: 2rem 3rem;
                border-radius: 12px;
                z-index: 10000;
                text-align: center;
            `
        }, message);
        
        document.body.appendChild(errorDiv);
        
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }
}

// Initialize app
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.frontendApp = new FrontendApp();
    });
} else {
    window.frontendApp = new FrontendApp();
}

