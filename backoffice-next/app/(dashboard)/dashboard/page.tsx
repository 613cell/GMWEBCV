'use client';

import { useEffect, useState } from 'react';
import { mediaDB, Media } from '@/lib/database-client';
import MediaGrid from '@/components/MediaGrid';
import UploadButton from '@/components/UploadButton';
import Sidebar from '@/components/Sidebar';
import SearchBar from '@/components/SearchBar';

export default function DashboardPage() {
  const [media, setMedia] = useState<Media[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [folderFilter, setFolderFilter] = useState<number | null>(null);
  const [typeFilter, setTypeFilter] = useState<'image' | 'video' | null>(null);

  useEffect(() => {
    loadMedia();
    setLoading(false);
  }, []);

  const loadMedia = async () => {
    try {
      const allMedia = await mediaDB.getAllMedia();
      setMedia(allMedia);
    } catch (error) {
      console.error('Error loading media:', error);
    }
  };

  const filteredMedia = media.filter((item) => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        item.title?.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query) ||
        item.tags?.some((tag) => tag.toLowerCase().includes(query));
      if (!matchesSearch) return false;
    }

    if (folderFilter !== null && item.folderId !== folderFilter) return false;
    if (typeFilter && item.type !== typeFilter) return false;

    return true;
  });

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
          {/* Header Section */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-5xl font-extralight text-gradient mb-2 tracking-tight">Médias</h1>
                <p className="text-gray-500 text-sm">
                  {filteredMedia.length} {filteredMedia.length === 1 ? 'média' : 'médias'} {searchQuery || folderFilter || typeFilter ? 'trouvé(s)' : 'au total'}
                </p>
              </div>
            </div>
            
            {/* Search and Filters Bar */}
            <div className="bg-white/60 backdrop-blur-md rounded-3xl p-4 border border-gray-200/50 shadow-lg mb-6">
              <div className="flex items-center gap-3">
                <SearchBar
                  value={searchQuery}
                  onChange={setSearchQuery}
                  onFolderFilterChange={setFolderFilter}
                  onTypeFilterChange={setTypeFilter}
                />
                <UploadButton onUploadComplete={loadMedia} />
              </div>
            </div>
          </div>
          
          {/* Media Grid */}
          <MediaGrid media={filteredMedia} onMediaUpdate={loadMedia} />
        </div>
      </main>
    </div>
  );
}

