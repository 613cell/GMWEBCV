'use client';

import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { mediaManagerServer } from '@/lib/media-manager-server';
import { Upload, Youtube, File, Loader2, X } from 'lucide-react';

interface UploadButtonProps {
  onUploadComplete: () => void;
}

export default function UploadButton({ onUploadComplete }: UploadButtonProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [showYouTubeInput, setShowYouTubeInput] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [mounted, setMounted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      const results = await mediaManagerServer.uploadFiles(files);

      await new Promise(resolve => setTimeout(resolve, 300));
      onUploadComplete();
      
      // Show success notification
      alert(`${results.length} fichier(s) téléchargé(s) avec succès`);
    } catch (error) {
      console.error('Upload error:', error);
      alert('Erreur lors du téléchargement');
    } finally {
      setIsUploading(false);
      setShowOptions(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleYouTubeSubmit = async () => {
    if (!youtubeUrl.trim()) return;

    setIsUploading(true);
    try {
      await mediaManagerServer.createYouTubeMedia(youtubeUrl);
      
      await new Promise(resolve => setTimeout(resolve, 300));
      onUploadComplete();
      
      alert('Vidéo YouTube ajoutée avec succès');
      setYoutubeUrl('');
      setShowYouTubeInput(false);
      setShowOptions(false);
    } catch (error) {
      console.error('YouTube upload error:', error);
      alert('Erreur lors de l\'ajout de la vidéo YouTube');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setShowOptions(true)}
        disabled={isUploading}
        className="px-5 py-2.5 bg-gradient-to-br from-white/90 to-white/70 backdrop-blur-md text-gray-800 rounded-2xl font-medium hover:from-white hover:to-white/90 transition-all duration-300 shadow-[0_8px_32px_rgba(0,0,0,0.08)] hover:shadow-[0_12px_48px_rgba(0,0,0,0.12)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm whitespace-nowrap hover:scale-105 border-2 border-white/80"
      >
        {isUploading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Téléchargement...</span>
          </>
        ) : (
          <>
            <Upload className="w-4 h-4" />
            <span>Télécharger</span>
          </>
        )}
      </button>

      {showOptions && !showYouTubeInput && mounted && createPortal(
        <div className="fixed inset-0 bg-gradient-to-br from-white/80 via-white/60 to-white/80 backdrop-blur-sm flex items-center justify-center" style={{ zIndex: 99999, position: 'fixed' }} onClick={() => setShowOptions(false)}>
          <div className="bg-gradient-to-br from-white via-white/95 to-white/90 backdrop-blur-xl rounded-3xl p-8 max-w-md w-full mx-4 shadow-[0_20px_64px_rgba(0,0,0,0.16)] border-2 border-white/60 relative" style={{ zIndex: 99999 }} onClick={(e) => e.stopPropagation()}>
            <h3 className="text-2xl font-light text-gray-800 mb-6">Ajouter un média</h3>
            <div className="space-y-4">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full px-6 py-4 bg-gradient-to-br from-white/90 to-white/70 backdrop-blur-md text-gray-800 rounded-2xl font-medium hover:from-white hover:to-white/90 transition-all duration-300 flex items-center justify-center gap-3 border-2 border-white/80 shadow-[0_8px_32px_rgba(0,0,0,0.08)] hover:shadow-[0_12px_48px_rgba(0,0,0,0.12)] hover:scale-[1.02]"
              >
                <File className="w-5 h-5" />
                <span>Uploader un fichier</span>
              </button>
              <button
                onClick={() => setShowYouTubeInput(true)}
                className="w-full px-6 py-4 bg-gradient-to-br from-white/90 to-white/70 backdrop-blur-md text-gray-800 rounded-2xl font-medium hover:from-white hover:to-white/90 transition-all duration-300 flex items-center justify-center gap-3 border-2 border-white/80 shadow-[0_8px_32px_rgba(0,0,0,0.08)] hover:shadow-[0_12px_48px_rgba(0,0,0,0.12)] hover:scale-[1.02]"
              >
                <Youtube className="w-5 h-5" />
                <span>Ajouter une vidéo YouTube</span>
              </button>
            </div>
            <button
              onClick={() => setShowOptions(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/60 backdrop-blur-sm transition-all duration-200 border border-white/40"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>,
        document.body
      )}

      {showYouTubeInput && mounted && createPortal(
        <div className="fixed inset-0 bg-gradient-to-br from-white/80 via-white/60 to-white/80 backdrop-blur-sm flex items-center justify-center" style={{ zIndex: 99999, position: 'fixed' }} onClick={() => { setShowYouTubeInput(false); setShowOptions(false); }}>
          <div className="bg-gradient-to-br from-white via-white/95 to-white/90 backdrop-blur-xl rounded-3xl p-8 max-w-md w-full mx-4 shadow-[0_20px_64px_rgba(0,0,0,0.16)] border-2 border-white/60 relative" style={{ zIndex: 99999 }} onClick={(e) => e.stopPropagation()}>
            <h3 className="text-2xl font-light text-gray-800 mb-6">Ajouter une vidéo YouTube</h3>
            <div className="space-y-4">
              <input
                type="text"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full px-4 py-3 border-2 border-white/60 bg-white/50 backdrop-blur-sm rounded-xl focus:border-white/80 focus:bg-white/70 focus:outline-none transition-all duration-200 text-gray-800 placeholder-gray-400"
                onKeyPress={(e) => e.key === 'Enter' && handleYouTubeSubmit()}
              />
              <div className="flex gap-4">
                <button
                  onClick={handleYouTubeSubmit}
                  className="flex-1 px-6 py-3 bg-gradient-to-br from-white/90 to-white/70 backdrop-blur-md text-gray-800 rounded-2xl font-medium hover:from-white hover:to-white/90 transition-all duration-300 border-2 border-white/80 shadow-[0_8px_32px_rgba(0,0,0,0.08)] hover:shadow-[0_12px_48px_rgba(0,0,0,0.12)] hover:scale-[1.02]"
                >
                  Ajouter
                </button>
                <button
                  onClick={() => { setShowYouTubeInput(false); setShowOptions(false); }}
                  className="flex-1 px-6 py-3 bg-white/40 backdrop-blur-sm text-gray-700 rounded-2xl font-medium hover:bg-white/60 transition-all duration-300 border-2 border-white/60 hover:border-white/80"
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,video/*"
        className="hidden"
        onChange={(e) => handleFileUpload(e.target.files)}
      />
    </>
  );
}

