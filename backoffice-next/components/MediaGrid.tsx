'use client';

import { useState } from 'react';
import { Media } from '@/lib/database';
import MediaCard from './MediaCard';
import MediaEditor from './MediaEditor';
import { Inbox } from 'lucide-react';

interface MediaGridProps {
  media: Media[];
  onMediaUpdate: () => void;
}

export default function MediaGrid({ media, onMediaUpdate }: MediaGridProps) {
  const [selectedMedia, setSelectedMedia] = useState<Media | null>(null);

  if (media.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="flex justify-center mb-4">
          <div className="p-6 bg-gray-100 rounded-full">
            <Inbox className="w-12 h-12 text-gray-400" />
          </div>
        </div>
        <p className="text-gray-500 text-lg font-medium">Aucun média trouvé</p>
        <p className="text-gray-400 text-sm mt-2">Ajoutez des médias pour commencer</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4">
        {media.map((item) => (
          <MediaCard
            key={item.id}
            media={item}
            onClick={() => setSelectedMedia(item)}
            onDelete={onMediaUpdate}
          />
        ))}
      </div>

      {selectedMedia && (
        <MediaEditor
          media={selectedMedia}
          onClose={() => setSelectedMedia(null)}
          onSave={onMediaUpdate}
        />
      )}
    </>
  );
}

