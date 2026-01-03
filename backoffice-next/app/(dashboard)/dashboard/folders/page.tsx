'use client';

import { useEffect, useState } from 'react';
import { mediaDB, Folder } from '@/lib/database-client';
import Sidebar from '@/components/Sidebar';
import { FolderOpen, Plus } from 'lucide-react';

export default function FoldersPage() {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFolders();
    setLoading(false);
  }, []);

  const loadFolders = async () => {
    try {
      const allFolders = await mediaDB.getAllFolders();
      setFolders(allFolders);
    } catch (error) {
      console.error('Error loading folders:', error);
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
                <h1 className="text-5xl font-extralight text-gradient mb-2 tracking-tight">Dossiers</h1>
                <p className="text-gray-500 text-sm">{folders.length} {folders.length === 1 ? 'dossier' : 'dossiers'}</p>
              </div>
            </div>
            <div className="bg-white/60 backdrop-blur-md rounded-3xl p-4 border border-gray-200/50 shadow-lg">
              <button className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-2xl font-medium hover:from-purple-700 hover:to-purple-800 transition-all duration-200 shadow-md hover:shadow-xl flex items-center gap-2 text-sm hover:scale-105">
                <Plus className="w-4 h-4" />
                <span>Nouveau dossier</span>
              </button>
            </div>
          </div>
          {folders.length === 0 ? (
            <div className="text-center py-20">
              <div className="flex justify-center mb-4">
                <div className="p-6 bg-gray-100 rounded-full">
                  <FolderOpen className="w-12 h-12 text-gray-400" />
                </div>
              </div>
              <p className="text-gray-500 text-lg font-medium">Aucun dossier pour le moment</p>
              <p className="text-gray-400 text-sm mt-2">Créez votre premier dossier pour organiser vos médias</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {folders.map((folder) => (
                <div
                  key={folder.id}
                  className="bg-white/80 backdrop-blur-sm rounded-3xl p-5 border border-gray-200/60 hover:border-purple-400/80 transition-all duration-300 cursor-pointer shadow-sm hover:shadow-2xl transform hover:-translate-y-1 hover:scale-[1.02]"
                >
                  <div className="flex justify-center mb-3">
                    <div className="p-4 bg-purple-50 rounded-2xl">
                      <FolderOpen className="w-8 h-8 text-purple-600" />
                    </div>
                  </div>
                  <h3 className="font-medium text-gray-900 text-center mb-2 text-sm truncate">{folder.name}</h3>
                  {folder.description && (
                    <p className="text-xs text-gray-500 text-center line-clamp-2">{folder.description}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

