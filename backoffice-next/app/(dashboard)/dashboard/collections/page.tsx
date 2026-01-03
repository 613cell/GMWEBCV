'use client';

import { useEffect, useState } from 'react';
import { mediaDB, Collection, Media } from '@/lib/database-client';
import Sidebar from '@/components/Sidebar';
import CollectionEditor from '@/components/CollectionEditor';
import { Film, Plus, Edit, Trash2 } from 'lucide-react';

interface CollectionWithCount extends Collection {
  actualMediaCount: number;
}

export default function CollectionsPage() {
  const [collections, setCollections] = useState<CollectionWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEditor, setShowEditor] = useState(false);
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null);

  useEffect(() => {
    loadCollections();
    setLoading(false);
  }, []);

  const loadCollections = async () => {
    try {
      const allCollections = await mediaDB.getAllCollections();
      const allMedia = await mediaDB.getAllMedia();
      
      // Create a map of existing, visible media for quick lookup
      const existingMediaMap = new Map<number, Media>();
      allMedia.forEach(media => {
        if (media.visible !== false) {
          existingMediaMap.set(media.id, media);
        }
      });
      
      // Calculate actual media count for each collection
      const collectionsWithCount: CollectionWithCount[] = allCollections.map(collection => {
        // Remove duplicates and filter out non-existent/hidden media
        const uniqueMediaIds = [...new Set(collection.mediaIds)];
        const actualMediaCount = uniqueMediaIds.filter(id => existingMediaMap.has(id)).length;
        
        return {
          ...collection,
          actualMediaCount
        };
      });
      
      setCollections(collectionsWithCount);
    } catch (error) {
      console.error('Error loading collections:', error);
    }
  };

  const handleNewCollection = () => {
    setEditingCollection(null);
    setShowEditor(true);
  };

  const handleEditCollection = (collection: Collection) => {
    setEditingCollection(collection);
    setShowEditor(true);
  };

  const handleDeleteCollection = async (id: number) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette collection ?')) {
      try {
        await mediaDB.deleteCollection(id);
        await loadCollections();
      } catch (error) {
        console.error('Error deleting collection:', error);
        alert('Erreur lors de la suppression');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <Sidebar />
      <main className="flex-1 ml-64">
        <div className="max-w-[1920px] mx-auto px-6 py-8">
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-5xl font-extralight text-gradient mb-2 tracking-tight">Collections</h1>
                <p className="text-gray-500 text-sm">{collections.length} {collections.length === 1 ? 'collection' : 'collections'}</p>
              </div>
            </div>
            <div className="bg-white/60 backdrop-blur-md rounded-3xl p-4 border border-gray-200/50 shadow-lg">
              <button
                onClick={handleNewCollection}
                className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-2xl font-medium hover:from-purple-700 hover:to-purple-800 transition-all duration-200 shadow-md hover:shadow-xl flex items-center gap-2 text-sm hover:scale-105"
              >
                <Plus className="w-4 h-4" />
                <span>Nouvelle collection</span>
              </button>
            </div>
          </div>

          {collections.length === 0 ? (
            <div className="text-center py-20">
              <div className="flex justify-center mb-4">
                <div className="p-6 bg-gray-100 rounded-full">
                  <Film className="w-12 h-12 text-gray-400" />
                </div>
              </div>
              <p className="text-gray-500 text-lg font-medium">Aucune collection pour le moment</p>
              <p className="text-gray-400 text-sm mt-2">Créez votre première collection pour organiser vos médias</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {collections.map((collection) => (
                <div
                  key={collection.id}
                  className="bg-white/80 backdrop-blur-sm rounded-3xl p-5 border border-gray-200/60 hover:border-purple-400/80 transition-all duration-300 shadow-sm hover:shadow-2xl transform hover:-translate-y-1 hover:scale-[1.02]"
                >
                  <div className="flex justify-center mb-3">
                    <div className="p-4 bg-pink-50 rounded-2xl">
                      <Film className="w-8 h-8 text-pink-600" />
                    </div>
                  </div>
                  <h3 className="font-medium text-gray-900 text-center mb-2 text-sm truncate">{collection.name}</h3>
                  {collection.description && (
                    <p className="text-xs text-gray-500 text-center mb-3 line-clamp-2">{collection.description}</p>
                  )}
                  <p className="text-xs text-gray-400 text-center mb-4">
                    {collection.actualMediaCount} média{collection.actualMediaCount > 1 ? 'x' : ''}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditCollection(collection)}
                      className="flex-1 px-3 py-1.5 bg-purple-100/80 text-purple-700 rounded-xl hover:bg-purple-200 transition-all duration-200 text-xs font-medium hover:scale-105 flex items-center justify-center"
                      title="Modifier"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteCollection(collection.id)}
                      className="px-3 py-1.5 bg-red-100/80 text-red-700 rounded-xl hover:bg-red-200 transition-all duration-200 text-xs font-medium hover:scale-105 flex items-center justify-center"
                      title="Supprimer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {showEditor && (
          <CollectionEditor
            collection={editingCollection}
            onClose={() => {
              setShowEditor(false);
              setEditingCollection(null);
            }}
            onSave={loadCollections}
          />
        )}
      </main>
    </div>
  );
}

