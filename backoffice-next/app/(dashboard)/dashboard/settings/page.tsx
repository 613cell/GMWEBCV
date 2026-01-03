'use client';

import { useEffect, useState } from 'react';
import { mediaDB } from '@/lib/database-client';
import Sidebar from '@/components/Sidebar';
import { Download, Trash2 } from 'lucide-react';

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(false);
  }, []);

  const handleClearDatabase = async () => {
    if (confirm('Êtes-vous sûr de vouloir effacer toutes les données ? Cette action est irréversible.')) {
      try {
        // Note: This would need to be implemented in the database class
        alert('Fonctionnalité à implémenter');
      } catch (error) {
        console.error('Error clearing database:', error);
        alert('Erreur lors de l\'effacement');
      }
    }
  };

  const handleExportDatabase = async () => {
    try {
      const media = await mediaDB.getAllMedia();
      const folders = await mediaDB.getAllFolders();
      
      const data = {
        media,
        folders,
        exportDate: new Date().toISOString(),
      };

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `media-library-export-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting database:', error);
      alert('Erreur lors de l\'export');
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
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="mb-8">
            <h1 className="text-5xl font-extralight text-gradient mb-2 tracking-tight">Paramètres</h1>
            <p className="text-gray-500 text-sm">Gestion de la base de données</p>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 border border-gray-200/60 shadow-lg mb-6">
            <h2 className="text-2xl font-light text-gray-800 mb-6">Gestion de la base de données</h2>
            
            <div className="space-y-3">
              <button
                onClick={handleExportDatabase}
                className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-2xl font-medium hover:from-purple-700 hover:to-purple-800 transition-all duration-200 shadow-md hover:shadow-xl hover:scale-[1.02] flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Exporter les données</span>
              </button>
              
              <button
                onClick={handleClearDatabase}
                className="w-full px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-2xl font-medium hover:from-red-600 hover:to-red-700 transition-all duration-200 shadow-md hover:shadow-xl hover:scale-[1.02] flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                <span>Effacer toutes les données</span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

