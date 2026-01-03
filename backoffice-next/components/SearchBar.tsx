'use client';

import { Search, Folder, Image, Video } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onFolderFilterChange: (value: number | null) => void;
  onTypeFilterChange: (value: 'image' | 'video' | null) => void;
}

export default function SearchBar({ value, onChange, onFolderFilterChange, onTypeFilterChange }: SearchBarProps) {
  return (
    <div className="flex items-center gap-3 flex-1">
      <div className="relative flex-1 max-w-lg">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Rechercher des médias..."
          className="w-full pl-11 pr-4 py-2.5 bg-white/80 backdrop-blur-sm border border-gray-300 rounded-2xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 focus:outline-none transition-all duration-200 text-sm shadow-sm hover:shadow-md"
        />
        <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
      </div>
      
      <div className="relative">
        <Folder className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none z-10" />
        <select
          onChange={(e) => onFolderFilterChange(e.target.value ? Number(e.target.value) : null)}
          className="pl-10 pr-4 py-2.5 bg-white/80 backdrop-blur-sm border border-gray-300 rounded-2xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 focus:outline-none transition-all duration-200 text-sm shadow-sm hover:shadow-md cursor-pointer min-w-[160px] appearance-none"
        >
          <option value="">Tous les dossiers</option>
        </select>
      </div>
      
      <div className="relative">
        <select
          onChange={(e) => onTypeFilterChange(e.target.value as 'image' | 'video' | null || null)}
          className="pl-10 pr-4 py-2.5 bg-white/80 backdrop-blur-sm border border-gray-300 rounded-2xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 focus:outline-none transition-all duration-200 text-sm shadow-sm hover:shadow-md cursor-pointer min-w-[140px] appearance-none"
        >
          <option value="">Tous les types</option>
          <option value="image">Images</option>
          <option value="video">Vidéos</option>
        </select>
        <Image className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none z-10" />
      </div>
    </div>
  );
}

