'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { mediaDB, Media, Collection } from '@/lib/database-client';
import '../../styles.css';

export default function CollectionPage() {
  const params = useParams();
  const router = useRouter();
  const collectionId = Number(params.id);
  
  const [collection, setCollection] = useState<Collection | null>(null);
  const [mediaItems, setMediaItems] = useState<Media[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [viewingMedia, setViewingMedia] = useState<Media | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    const loadCollection = async () => {
      try {
        const coll = await mediaDB.getCollection(collectionId);
        if (!coll) {
          console.error('Collection not found');
          return;
        }
        setCollection(coll);

        // Load media items
        const allMedia = await mediaDB.getAllMedia();
        
        // Remove duplicates from mediaIds and filter out non-existent media
        const uniqueMediaIds = [...new Set(coll.mediaIds)];
        const existingMediaMap = new Map(allMedia.map(m => [m.id, m]));
        
        const collectionMedia = uniqueMediaIds
          .map(id => existingMediaMap.get(id))
          .filter((m): m is Media => m !== undefined && m.visible !== false);
        
        setMediaItems(collectionMedia);
        
        // Log for debugging
        console.log('Collection media count:', {
          collectionId: coll.id,
          mediaIdsInCollection: coll.mediaIds.length,
          uniqueMediaIds: uniqueMediaIds.length,
          existingMedia: collectionMedia.length,
          mediaItems: collectionMedia.map(m => ({ id: m.id, title: m.title }))
        });
      } catch (error) {
        console.error('Error loading collection:', error);
      } finally {
        setLoading(false);
      }
    };

    if (collectionId) {
      loadCollection();
    }
  }, [collectionId]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // If viewing media, only handle Escape to close
      if (viewingMedia) {
        if (e.key === 'Escape') {
          setViewingMedia(null);
        }
        return;
      }

      // Navigation when not viewing media
      if (mediaItems.length === 0) return;

      switch (e.key) {
        case 'ArrowRight':
          setSelectedIndex((prev) => (prev + 1) % mediaItems.length);
          break;
        case 'ArrowLeft':
          setSelectedIndex((prev) => (prev - 1 + mediaItems.length) % mediaItems.length);
          break;
        case 'Enter':
          const selected = mediaItems[selectedIndex];
          if (selected) {
            setViewingMedia(selected);
          }
          break;
        case 'Escape':
          router.push('/frontend');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mediaItems, selectedIndex, viewingMedia, router]);

  if (loading) {
    return (
      <div className="ps-vita-loading">
        <div className="loading-spinner"></div>
        <p>Chargement...</p>
      </div>
    );
  }

  if (!collection) {
    return (
      <div className="ps-vita-container">
        <div className="empty-state">
          <div className="empty-icon">❌</div>
          <h2>Collection introuvable</h2>
          <button 
            onClick={() => router.push('/frontend')}
            className="back-button"
          >
            Retour au menu
          </button>
        </div>
      </div>
    );
  }

  // Helper function to get media URL - prioritize base64 data over blob URLs
  // This prevents blob URL expiration issues
  const getMediaUrl = (media: Media): string => {
    // Always prefer base64 data if available (prevents blob URL expiration)
    if (media.data) {
      return media.data;
    }
    // Fallback to URL (may be expired blob URL, but we'll handle that in onError)
    return media.url;
  };

  if (viewingMedia) {
    const mediaUrl = getMediaUrl(viewingMedia);
    const isVideo = viewingMedia.type === 'video' || viewingMedia.mimeType === 'video/youtube';
    
    return (
      <div className="ps-vita-viewer">
        <button 
          className="viewer-close-btn"
          onClick={() => setViewingMedia(null)}
        >
          ×
        </button>
        <div className="viewer-content-wrapper">
          <div className="viewer-content">
            {isVideo ? (
              viewingMedia.mimeType === 'video/youtube' && viewingMedia.youtubeId ? (
                <iframe
                  src={`https://www.youtube.com/embed/${viewingMedia.youtubeId}?autoplay=1`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="viewer-iframe"
                />
              ) : (
                <video 
                  src={mediaUrl} 
                  controls 
                  autoPlay
                  className="viewer-video"
                />
              )
            ) : (
              <img 
                src={mediaUrl} 
                alt={viewingMedia.title || viewingMedia.name}
                className="viewer-image"
              />
            )}
          </div>
          {(viewingMedia.description || viewingMedia.title) && (
            <div className="viewer-description">
              <h3 className="viewer-title">{viewingMedia.title || viewingMedia.name}</h3>
              {viewingMedia.description && (
                <p className="viewer-description-text">{viewingMedia.description}</p>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (mediaItems.length === 0) {
    return (
      <div className="ps-vita-container">
        <button 
          className="back-button-top"
          onClick={() => router.push('/frontend')}
        >
          ← Retour
        </button>
        <div className="empty-state">
          <div className="empty-icon">📁</div>
          <h2>{collection.name}</h2>
          <p>Cette collection est vide</p>
        </div>
      </div>
    );
  }

  return (
    <div className="ps-vita-container">
      <button 
        className="back-button-top"
        onClick={() => router.push('/frontend')}
      >
        ← Retour
      </button>
      
      <div className="collection-header">
        <h1>{collection.name}</h1>
        {collection.description && <p>{collection.description}</p>}
      </div>

      <div className="ps-vita-menu">
        {mediaItems.map((media, index) => {
          const isSelected = index === selectedIndex;
          const position = index - selectedIndex;
          const absPosition = Math.abs(position);
          
          return (
            <div
              key={media.id}
              className={`ps-vita-card ${isSelected ? 'selected' : ''} ${isTransitioning && isSelected ? 'enlarging' : ''}`}
              style={{
                '--position': position,
                '--abs-position': absPosition,
              } as React.CSSProperties}
              onClick={() => {
                if (isSelected) {
                  setIsTransitioning(true);
                  setTimeout(() => {
                    setViewingMedia(media);
                    setIsTransitioning(false);
                  }, 400);
                } else {
                  setSelectedIndex(index);
                }
              }}
            >
              <div className="card-media-content">
                {media.mimeType === 'video/youtube' || media.youtubeId ? (
                  <img 
                    src={media.thumbnailUrl || `https://img.youtube.com/vi/${media.youtubeId}/maxresdefault.jpg`}
                    alt={media.title || media.name}
                    loading="lazy"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      if (media.youtubeId) {
                        target.src = `https://img.youtube.com/vi/${media.youtubeId}/hqdefault.jpg`;
                      }
                    }}
                  />
                ) : media.type === 'video' ? (
                  <video 
                    src={getMediaUrl(media)}
                    muted
                    preload="metadata"
                    onLoadedMetadata={(e) => {
                      (e.target as HTMLVideoElement).currentTime = 0.1;
                    }}
                  />
                ) : (
                  <img 
                    src={getMediaUrl(media)} 
                    alt={media.title || media.name}
                    loading="lazy"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      // If URL fails, try using data
                      if (media.data && target.src !== media.data) {
                        target.src = media.data;
                      }
                    }}
                  />
                )}
              </div>
              <div className="card-title-overlay">
                <span>{media.title || media.name}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation arrows */}
      {mediaItems.length > 1 && (
        <>
          <button
            className="nav-arrow-button nav-arrow-left"
            onClick={() => setSelectedIndex((prev) => (prev - 1 + mediaItems.length) % mediaItems.length)}
            aria-label="Média précédent"
          >
            <ChevronLeft className="nav-arrow-icon" />
          </button>
          <button
            className="nav-arrow-button nav-arrow-right"
            onClick={() => setSelectedIndex((prev) => (prev + 1) % mediaItems.length)}
            aria-label="Média suivant"
          >
            <ChevronRight className="nav-arrow-icon" />
          </button>
        </>
      )}
    </div>
  );
}

