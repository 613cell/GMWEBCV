/**
 * UI Animations
 * Handles smooth animations and transitions
 */

class UIAnimations {
    constructor() {
        this.init();
    }

    init() {
        // Fade in animation for cards
        this.setupCardAnimations();
        
        // Smooth scroll behavior
        this.setupSmoothScroll();
    }

    setupCardAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, {
            threshold: 0.1
        });

        // Observe media cards
        const observeCards = () => {
            const cards = document.querySelectorAll('.media-card');
            cards.forEach(card => {
                card.style.opacity = '0';
                card.style.transform = 'translateY(20px)';
                card.style.transition = 'opacity 0.5s ease-out, transform 0.5s ease-out';
                observer.observe(card);
            });
        };

        // Observe when grid changes
        const grid = document.getElementById('media-grid');
        if (grid) {
            const mutationObserver = new MutationObserver(observeCards);
            mutationObserver.observe(grid, { childList: true });
            observeCards();
        }
    }

    setupSmoothScroll() {
        // Add smooth scroll to media container
        const container = document.querySelector('.media-container');
        if (container) {
            container.style.scrollBehavior = 'smooth';
        }
    }

    fadeIn(element, duration = 300) {
        element.style.opacity = '0';
        element.style.transition = `opacity ${duration}ms ease-in`;
        
        requestAnimationFrame(() => {
            element.style.opacity = '1';
        });
    }

    fadeOut(element, duration = 300) {
        element.style.transition = `opacity ${duration}ms ease-out`;
        element.style.opacity = '0';
        
        return new Promise(resolve => {
            setTimeout(resolve, duration);
        });
    }

    slideIn(element, direction = 'left', duration = 400) {
        const directions = {
            left: { from: '-100%', to: '0' },
            right: { from: '100%', to: '0' },
            up: { from: '100%', to: '0' },
            down: { from: '-100%', to: '0' }
        };

        const dir = directions[direction] || directions.left;
        const prop = direction === 'left' || direction === 'right' ? 'translateX' : 'translateY';

        element.style.transform = `${prop}(${dir.from})`;
        const easing = (typeof Config !== 'undefined' && Config.ui && Config.ui.transitionEasing) 
            ? Config.ui.transitionEasing 
            : 'cubic-bezier(0.4, 0, 0.2, 1)';
        element.style.transition = `transform ${duration}ms ${easing}`;

        requestAnimationFrame(() => {
            element.style.transform = `${prop}(${dir.to})`;
        });
    }
}

// Initialize
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.uiAnimations = new UIAnimations();
    });
} else {
    window.uiAnimations = new UIAnimations();
}

