'use client';

import { useState, useEffect, useRef } from 'react';
import { Media, mediaDB } from '@/lib/database-client';
import { X } from 'lucide-react';

interface MediaEditorProps {
  media: Media;
  onClose: () => void;
  onSave: () => void;
}

export default function MediaEditor({ media, onClose, onSave }: MediaEditorProps) {
  const [title, setTitle] = useState(media.title);
  const [description, setDescription] = useState(media.description);
  const [tags, setTags] = useState(media.tags.join(', '));
  const [visible, setVisible] = useState(media.visible);
  const [saving, setSaving] = useState(false);
  const [allTags, setAllTags] = useState<string[]>([]);
  const [tagSuggestions, setTagSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [tagInputValue, setTagInputValue] = useState('');
  const tagsInputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // Load all existing tags
  useEffect(() => {
    const loadTags = async () => {
      try {
        const response = await fetch('/api/tags');
        if (response.ok) {
          const tags = await response.json();
          setAllTags(tags);
        }
      } catch (error) {
        console.error('Error loading tags:', error);
      }
    };
    loadTags();
  }, []);

  // Handle tag input changes and show suggestions
  const handleTagInputChange = (value: string) => {
    setTags(value);
    setTagInputValue(value);
    
    // Get the current tag being typed (last part after comma)
    const parts = value.split(',');
    const currentTag = parts[parts.length - 1].trim().toLowerCase();
    
    if (currentTag.length > 0) {
      // Filter tags that start with the current input
      const filtered = allTags.filter(tag => 
        tag.toLowerCase().startsWith(currentTag) && 
        !value.toLowerCase().includes(tag.toLowerCase() + ',')
      );
      setTagSuggestions(filtered.slice(0, 10)); // Show max 10 suggestions
      setShowSuggestions(filtered.length > 0);
    } else {
      setShowSuggestions(false);
      setTagSuggestions([]);
    }
  };

  // Insert a suggested tag
  const insertTag = (tag: string) => {
    const parts = tags.split(',');
    parts[parts.length - 1] = tag;
    const newTags = parts.join(', ') + (tags.trim().endsWith(',') ? '' : ', ');
    setTags(newTags);
    setTagInputValue(newTags);
    setShowSuggestions(false);
    tagsInputRef.current?.focus();
  };

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        tagsInputRef.current &&
        !tagsInputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await mediaDB.updateMedia(media.id, {
        title: title.trim(),
        description: description.trim(),
        tags: tags.split(',').map(t => t.trim()).filter(t => t.length > 0),
        visible,
      });
      onSave();
      onClose();
    } catch (error) {
      console.error('Error updating media:', error);
      alert('Erreur lors de la mise à jour');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-2xl font-light text-gradient">Modifier le média</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl overflow-hidden">
            {media.mimeType === 'video/youtube' || media.youtubeId ? (
              <iframe
                src={media.url}
                className="w-full h-full"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : media.type === 'video' ? (
              <video src={media.url} controls className="w-full h-full" />
            ) : (
              <img src={media.url} alt={media.title} className="w-full h-full object-contain" />
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Titre</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none transition-colors resize-none"
            />
          </div>

          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-2">Tags (séparés par des virgules)</label>
            <div className="relative">
              <input
                ref={tagsInputRef}
                type="text"
                value={tags}
                onChange={(e) => handleTagInputChange(e.target.value)}
                onFocus={() => {
                  if (tagSuggestions.length > 0) {
                    setShowSuggestions(true);
                  }
                }}
                placeholder="ex: nature, paysage, été"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none transition-colors"
              />
              {showSuggestions && tagSuggestions.length > 0 && (
                <div
                  ref={suggestionsRef}
                  className="absolute z-50 w-full mt-1 bg-white border-2 border-purple-200 rounded-xl shadow-lg max-h-60 overflow-y-auto"
                >
                  {tagSuggestions.map((tag, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => insertTag(tag)}
                      className="w-full text-left px-4 py-2 hover:bg-purple-50 transition-colors first:rounded-t-xl last:rounded-b-xl"
                    >
                      <span className="text-gray-700">{tag}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            {allTags.length > 0 && (
              <p className="mt-2 text-xs text-gray-500">
                Tags disponibles: {allTags.slice(0, 10).join(', ')}
                {allTags.length > 10 && ` +${allTags.length - 10} autres...`}
              </p>
            )}
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="visible"
              checked={visible}
              onChange={(e) => setVisible(e.target.checked)}
              className="w-5 h-5 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
            />
            <label htmlFor="visible" className="ml-2 text-sm font-medium text-gray-700">
              Visible dans l'application
            </label>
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
            disabled={saving}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl font-medium hover:from-purple-700 hover:to-purple-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>
      </div>
    </div>
  );
}

