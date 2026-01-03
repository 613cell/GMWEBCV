/**
 * Application Configuration
 */

(function() {
    'use strict';
    
    const Config = {
        // UI settings
        ui: {
            cardSize: 'large',            // 'small', 'medium', 'large'
            animationDuration: 300,       // Animation duration (ms)
            transitionEasing: 'cubic-bezier(0.4, 0, 0.2, 1)',
            itemsPerPage: 12,
            autoPlayVideos: true
        },

        // Media settings
        media: {
            maxFileSize: 500 * 1024 * 1024,  // 500MB
            allowedImageTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
            allowedVideoTypes: ['video/mp4', 'video/webm', 'video/ogg'],
            thumbnailSize: 400
        },

        // Navigation settings
        navigation: {
            enableKeyboard: true,         // Enable keyboard navigation
            enableMouse: true             // Enable mouse navigation
        }
    };
    
    // Make Config available globally
    if (typeof window !== 'undefined') {
        window.Config = Config;
    } else if (typeof global !== 'undefined') {
        global.Config = Config;
    }
})();

