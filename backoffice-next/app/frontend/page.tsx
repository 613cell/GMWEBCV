'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Home, ChevronLeft, ChevronRight } from 'lucide-react';
import { mediaDB } from '@/lib/database-client';

interface Collection {
  id: number;
  name: string;
  description?: string;
  mediaIds: number[];
}

export default function FrontendPage() {
  const router = useRouter();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    const loadCollections = async () => {
      try {
        const allCollections = await mediaDB.getAllCollections();
        setCollections(allCollections);
      } catch (error) {
        console.error('Error loading collections:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCollections();
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (collections.length === 0) return;

      switch (e.key) {
        case 'ArrowRight':
          setSelectedIndex((prev) => (prev + 1) % collections.length);
          break;
        case 'ArrowLeft':
          setSelectedIndex((prev) => (prev - 1 + collections.length) % collections.length);
          break;
        case 'Enter':
          // Navigate to collection
          const selected = collections[selectedIndex];
          if (selected) {
            window.location.href = `/frontend/collection/${selected.id}`;
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [collections, selectedIndex]);

  if (loading) {
    return (
      <div className="ps-vita-loading">
        <div className="loading-spinner"></div>
        <p>Chargement...</p>
      </div>
    );
  }

  if (collections.length === 0) {
    return (
      <div className="ps-vita-container">
        <div className="empty-state">
          <div className="empty-icon">📁</div>
          <h2>Aucune collection disponible</h2>
          <p>Utilisez le backoffice pour créer des collections</p>
        </div>
      </div>
    );
  }

  return (
    <div className="ps-vita-container">
      <div className="ps-vita-menu">
        {collections.map((collection, index) => {
          const isSelected = index === selectedIndex;
          const position = index - selectedIndex;
          const absPosition = Math.abs(position);
          
          return (
            <div
              key={collection.id}
              className={`ps-vita-card ${isSelected ? 'selected' : ''}`}
              style={{
                '--position': position,
                '--abs-position': absPosition,
              } as React.CSSProperties}
              onClick={() => {
                window.location.href = `/frontend/collection/${collection.id}`;
              }}
            >
              <div className="card-thumbnail-grid">
                <CollectionThumbnails collectionId={collection.id} />
              </div>
              <div className="card-title-overlay">
                <span>{collection.name}</span>
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Navigation arrows */}
      {collections.length > 1 && (
        <>
          <button
            className="nav-arrow-button nav-arrow-left"
            onClick={() => setSelectedIndex((prev) => (prev - 1 + collections.length) % collections.length)}
            aria-label="Collection précédente"
          >
            <ChevronLeft className="nav-arrow-icon" />
          </button>
          <button
            className="nav-arrow-button nav-arrow-right"
            onClick={() => setSelectedIndex((prev) => (prev + 1) % collections.length)}
            aria-label="Collection suivante"
          >
            <ChevronRight className="nav-arrow-icon" />
          </button>
        </>
      )}
      
      {/* Home button to backoffice */}
      <button
        className="home-bubble-button"
        onClick={() => router.push('/dashboard')}
        aria-label="Accéder au backoffice"
      >
        <Home className="home-icon" />
      </button>
    </div>
  );
}

function CollectionThumbnails({ collectionId }: { collectionId: number }) {
  const [thumbnails, setThumbnails] = useState<string[]>([]);

  useEffect(() => {
    const loadThumbnails = async () => {
      try {
        const collection = await mediaDB.getCollection(collectionId);
        if (!collection || !collection.mediaIds || collection.mediaIds.length === 0) {
          return;
        }

        const allMedia = await mediaDB.getAllMedia();
        const collectionMedia = allMedia
          .filter(m => collection.mediaIds.includes(m.id) && m.visible !== false)
          .slice(0, 4);

        const urls = collectionMedia.map(media => {
          if (media.mimeType === 'video/youtube' || media.youtubeId) {
            return media.thumbnailUrl || `https://img.youtube.com/vi/${media.youtubeId}/maxresdefault.jpg`;
          }
          // Use data if available (base64), otherwise use url
          return media.data || media.url;
        });

        setThumbnails(urls);
      } catch (error) {
        console.error('Error loading thumbnails:', error);
      }
    };

    loadThumbnails();
  }, [collectionId]);

  return (
    <>
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="thumbnail-cell">
          {thumbnails[i] && (
            <img 
              src={thumbnails[i]} 
              alt="" 
              loading="lazy"
              onError={(e) => {
                // If thumbnail fails to load, try to get base64 data from media
                const target = e.target as HTMLImageElement;
                // This is a fallback - the thumbnail should already be using data if available
                // But we'll keep this as a safety net
                console.warn('Thumbnail failed to load:', thumbnails[i]);
              }}
            />
          )}
        </div>
      ))}
    </>
  );
}
