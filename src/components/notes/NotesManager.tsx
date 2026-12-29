import React, { useState, useMemo } from 'react';
import { useLifeOS } from '../../context/LifeOSContext';
import { Note } from '../../types';
import { NoteModal } from './NoteModal';
import { EmptyState } from '../common/EmptyState';
import {
  Plus,
  BookOpen,
  Pin,
  Star,
  Edit2,
  Trash2,
  FolderKanban,
  FileText,
  Search,
} from 'lucide-react';

export function NotesManager() {
  const {
    data,
    togglePinNote,
    toggleFavoriteNote,
    deleteNote,
    domainFilter,
    searchQuery,
  } = useLifeOS();

  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filteredNotes = useMemo(() => {
    return data.notes.filter((note) => {
      if (domainFilter !== 'all' && note.context !== domainFilter) return false;
      if (categoryFilter !== 'all' && note.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!note.title.toLowerCase().includes(q) && !note.content.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    }).sort((a, b) => {
      // Pinned first, then favorites, then updated date
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      if (a.isFavorite && !b.isFavorite) return -1;
      if (!a.isFavorite && b.isFavorite) return 1;
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [data.notes, domainFilter, categoryFilter, searchQuery]);

  const handleCreate = () => {
    setSelectedNote(null);
    setIsModalOpen(true);
  };

  const handleEdit = (note: Note) => {
    setSelectedNote(note);
    setIsModalOpen(true);
  };

  const categories = ['all', 'idea', 'architecture', 'meeting', 'journal', 'resource'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Knowledge Base & Notes
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Capture architectural models, meeting notes, insights, and study summaries.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreate}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white rounded-lg transition-colors shadow-xs cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>New Note</span>
        </button>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-800/80 rounded-xl overflow-x-auto w-fit">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors capitalize whitespace-nowrap ${
              categoryFilter === cat
                ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs'
                : 'text-neutral-500 hover:text-neutral-800 dark:text-neutral-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Notes Grid */}
      {filteredNotes.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No notes found"
          description="Capture your first concept note or architectural insight."
          actionLabel="Create Note"
          onAction={handleCreate}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNotes.map((note) => {
            const project = data.projects.find((p) => p.id === note.projectId);

            return (
              <div
                key={note.id}
                onClick={() => handleEdit(note)}
                className="group flex flex-col justify-between rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 shadow-xs hover:border-neutral-300 dark:hover:border-neutral-700 hover:shadow-sm cursor-pointer transition-all"
              >
                <div>
                  {/* Top Bar with Category, Pin, Favorite */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400">
                      {note.category}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          togglePinNote(note.id);
                        }}
                        className={`p-1 rounded-md transition-colors ${
                          note.isPinned
                            ? 'text-amber-500'
                            : 'text-neutral-300 hover:text-neutral-600 dark:hover:text-neutral-200'
                        }`}
                        title={note.isPinned ? 'Unpin' : 'Pin note'}
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavoriteNote(note.id);
                        }}
                        className={`p-1 rounded-md transition-colors ${
                          note.isFavorite
                            ? 'text-amber-500 fill-amber-500'
                            : 'text-neutral-300 hover:text-neutral-600 dark:hover:text-neutral-200'
                        }`}
                        title={note.isFavorite ? 'Unfavorite' : 'Favorite note'}
                      >
                        <Star className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {note.title}
                  </h3>

                  <div className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-4 font-mono whitespace-pre-line mb-4">
                    {note.content}
                  </div>
                </div>

                <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800/80 flex items-center justify-between text-[11px] text-neutral-400 font-mono">
                  {project ? (
                    <span className="flex items-center gap-1 truncate max-w-[160px] text-neutral-600 dark:text-neutral-300">
                      <FolderKanban className="w-3 h-3 text-blue-500 shrink-0" />
                      <span className="truncate">{project.name}</span>
                    </span>
                  ) : (
                    <span>{note.updatedAt}</span>
                  )}

                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEdit(note);
                      }}
                      className="p-1 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNote(note.id);
                      }}
                      className="p-1 text-neutral-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Note Modal */}
      <NoteModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        noteToEdit={selectedNote}
      />
    </div>
  );
}
