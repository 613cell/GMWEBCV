'use client';

import { useState, useEffect } from 'react';
import { Collection, Media, mediaDB } from '@/lib/database-client';
import { Check } from 'lucide-react';

interface CollectionEditorProps {
  collection?: Collection | null;
  onClose: () => void;
  onSave: () => void;
}

export default function CollectionEditor({ collection, onClose, onSave }: CollectionEditorProps) {
  const [name, setName] = useState(collection?.name || '');
  const [description, setDescription] = useState(collection?.description || '');
  const [allMedia, setAllMedia] = useState<Media[]>([]);
  const [selectedMediaIds, setSelectedMediaIds] = useState<number[]>(collection?.mediaIds || []);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMedia = async () => {
      try {
        const media = await mediaDB.getAllMedia();
        setAllMedia(media);
      } catch (error) {
        console.error('Error loading media:', error);
      } finally {
        setLoading(false);
      }
    };
    loadMedia();
  }, []);

  const handleSave = async () => {
    if (!name.trim()) {
      alert('Veuillez entrer un nom pour la collection');
      return;
    }

    setSaving(true);
    try {
      const collectionData: Omit<Collection, 'id'> = {
        name: name.trim(),
        description: description.trim(),
        mediaIds: selectedMediaIds,
        createdAt: collection?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      if (collection?.id) {
        await mediaDB.updateCollection(collection.id, collectionData);
      } else {
        await mediaDB.addCollection(collectionData);
      }

      onSave();
      onClose();
    } catch (error) {
      console.error('Error saving collection:', error);
      alert('Erreur lors de l\'enregistrement');
    } finally {
      setSaving(false);
    }
  };

  const toggleMediaSelection = (mediaId: number) => {
    setSelectedMediaIds((prev) =>
      prev.includes(mediaId)
        ? prev.filter((id) => id !== mediaId)
        : [...prev, mediaId]
    );
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-2xl font-light text-gradient">
            {collection ? 'Modifier la collection' : 'Nouvelle collection'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"
          >
            ×
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nom de la collection</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ma collection"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Description de la collection..."
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none transition-colors resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sélectionner les médias ({selectedMediaIds.length} sélectionné{selectedMediaIds.length > 1 ? 's' : ''})
            </label>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-2"></div>
                <p className="text-gray-500 text-sm">Chargement des médias...</p>
              </div>
            ) : allMedia.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed border-gray-200 rounded-xl">
                <p className="text-gray-500">Aucun média disponible</p>
              </div>
            ) : (
              <div className="border-2 border-gray-200 rounded-xl p-4 max-h-96 overflow-y-auto">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {allMedia.map((media) => {
                    const isSelected = selectedMediaIds.includes(media.id);
                    return (
                      <div
                        key={media.id}
                        onClick={() => toggleMediaSelection(media.id)}
                        className={`relative aspect-video rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${
                          isSelected
                            ? 'border-purple-500 ring-2 ring-purple-200'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        {media.mimeType === 'video/youtube' || media.youtubeId ? (
                          <img
                            src={media.thumbnailUrl || `https://img.youtube.com/vi/${media.youtubeId}/maxresdefault.jpg`}
                            alt={media.title}
                            className="w-full h-full object-cover"
                          />
                        ) : media.type === 'video' ? (
                          <video
                            src={media.url}
                            className="w-full h-full object-cover"
                            muted
                            preload="metadata"
                          />
                        ) : (
                          <img src={media.url} alt={media.title} className="w-full h-full object-cover" />
                        )}
                        {isSelected && (
                          <div className="absolute inset-0 bg-purple-500 bg-opacity-30 flex items-center justify-center">
                            <div className="bg-purple-600 text-white rounded-full w-8 h-8 flex items-center justify-center">
                              <Check className="w-5 h-5" />
                            </div>
                          </div>
                        )}
                        <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 truncate">
                          {media.title || media.name}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="p-6 border-t border-gray-200 flex justify-end gap-4">
          <button
            onClick={onClose}
            className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
          >
            Annuler
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !name.trim()}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl font-medium hover:from-purple-700 hover:to-purple-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>
      </div>
    </div>
  );
}

