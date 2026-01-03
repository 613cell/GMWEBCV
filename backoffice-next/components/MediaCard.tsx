'use client';

import { Media } from '@/lib/database-client';
import { mediaDB } from '@/lib/database-client';
import { mediaManager } from '@/lib/media-manager';
import { Trash2, Video, Image as ImageIcon } from 'lucide-react';

interface MediaCardProps {
  media: Media;
  onClick: () => void;
  onDelete: () => void;
}

export default function MediaCard({ media, onClick, onDelete }: MediaCardProps) {
  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Êtes-vous sûr de vouloir supprimer ce média ?')) {
      try {
        await mediaDB.deleteMedia(media.id);
        mediaManager.revokeURL(media.id);
        onDelete();
      } catch (error) {
        console.error('Error deleting media:', error);
        alert('Erreur lors de la suppression');
      }
    }
  };

  // Helper function to get media URL
  const getMediaUrl = (media: Media): string => {
    // Use API URL if available (new SQLite system)
    if (media.url && (media.url.startsWith('/api/media/file/') || media.url.startsWith('http'))) {
      return media.url;
    }
    // Generate API URL if we have an ID but no URL (new system)
    if (media.id && !media.url) {
      return `/api/media/file/${media.id}`;
    }
    // Fallback to base64 data if available (old IndexedDB system)
    if ((media as any).data) {
      return (media as any).data;
    }
    // Fallback to url field
    return media.url || '';
  };

  const thumbnailUrl = media.mimeType === 'video/youtube' || media.youtubeId
    ? media.thumbnailUrl || `https://img.youtube.com/vi/${media.youtubeId}/maxresdefault.jpg`
    : getMediaUrl(media);

  return (
    <div
      onClick={onClick}
      className="group relative bg-white rounded-3xl overflow-hidden border border-gray-200/60 hover:border-purple-400/80 transition-all duration-300 cursor-pointer shadow-sm hover:shadow-2xl transform hover:-translate-y-1 hover:scale-[1.02] backdrop-blur-sm"
    >
      <div className="aspect-[4/3] bg-gradient-to-br from-gray-50 to-gray-100 relative overflow-hidden">
        {media.mimeType === 'video/youtube' || media.youtubeId ? (
          <img
            src={thumbnailUrl}
            alt={media.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              if (media.youtubeId) {
                target.src = `https://img.youtube.com/vi/${media.youtubeId}/hqdefault.jpg`;
              } else if (media.id && !target.src.includes('/api/media/file/')) {
                // Fallback to API URL if thumbnail fails
                target.src = `/api/media/file/${media.id}`;
              }
            }}
          />
        ) : media.type === 'video' ? (
          <video
            src={getMediaUrl(media)}
            className="w-full h-full object-cover"
            muted
            preload="metadata"
            onLoadedMetadata={(e) => {
              (e.target as HTMLVideoElement).currentTime = 0.1;
            }}
            onError={(e) => {
              const target = e.target as HTMLVideoElement;
              // If URL fails, try API URL if not already using it
              if (!target.src.includes('/api/media/file/') && media.id) {
                target.src = `/api/media/file/${media.id}`;
              }
            }}
          />
        ) : (
          <img
            src={getMediaUrl(media)}
            alt={media.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              // If URL fails, try API URL if not already using it
              if (!target.src.includes('/api/media/file/') && media.id) {
                target.src = `/api/media/file/${media.id}`;
              }
            }}
          />
        )}
        
        <div className="absolute top-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button
            onClick={handleDelete}
            className="p-2 bg-red-500/90 backdrop-blur-sm text-white rounded-xl hover:bg-red-600 transition-all duration-200 shadow-lg hover:scale-110"
            title="Supprimer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <div className="p-3 bg-white/80 backdrop-blur-sm">
        <h3 className="font-medium text-gray-900 truncate mb-1.5 text-sm leading-tight">{media.title || media.name}</h3>
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span className="flex items-center gap-1.5">
            {media.type === 'video' ? (
              <Video className="w-3.5 h-3.5 text-gray-400" />
            ) : (
              <ImageIcon className="w-3.5 h-3.5 text-gray-400" />
            )}
            <span className="capitalize">{media.mimeType === 'video/youtube' ? 'YouTube' : media.type}</span>
          </span>
          <span className="text-gray-400">{media.size > 0 ? formatFileSize(media.size) : 'URL'}</span>
        </div>
      </div>
    </div>
  );
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

