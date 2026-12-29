import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Note } from '../../types';
import { useLifeOS } from '../../context/LifeOSContext';
import { Trash2, Pin, Star } from 'lucide-react';

interface NoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  noteToEdit?: Note | null;
}

export function NoteModal({ isOpen, onClose, noteToEdit }: NoteModalProps) {
  const { addNote, updateNote, deleteNote, data, domainFilter } = useLifeOS();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<Note['category']>('idea');
  const [context, setContext] = useState<'work' | 'personal' | 'learning'>('work');
  const [projectId, setProjectId] = useState<string>('');
  const [isPinned, setIsPinned] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    if (noteToEdit) {
      setTitle(noteToEdit.title);
      setContent(noteToEdit.content);
      setCategory(noteToEdit.category);
      setContext(noteToEdit.context);
      setProjectId(noteToEdit.projectId || '');
      setIsPinned(noteToEdit.isPinned);
      setIsFavorite(noteToEdit.isFavorite);
    } else {
      setTitle('');
      setContent('');
      setCategory('idea');
      setContext(domainFilter === 'all' ? 'work' : domainFilter);
      setProjectId('');
      setIsPinned(false);
      setIsFavorite(false);
    }
  }, [noteToEdit, isOpen, domainFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (noteToEdit) {
      updateNote(noteToEdit.id, {
        title: title.trim(),
        content: content.trim(),
        category,
        context,
        projectId: projectId || undefined,
        isPinned,
        isFavorite,
      });
    } else {
      addNote({
        title: title.trim(),
        content: content.trim(),
        category,
        context,
        projectId: projectId || undefined,
        isPinned,
        isFavorite,
      });
    }

    onClose();
  };

  const handleDelete = () => {
    if (noteToEdit) {
      deleteNote(noteToEdit.id);
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={noteToEdit ? 'Edit Note' : 'Create Note'}
      description="Capture insights, architectural specs, and meeting takeaways."
      maxWidth="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
            Note Title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Fluid Scaling Design Token Spec"
            className="w-full px-3 py-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
            autoFocus
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
            Content
          </label>
          <textarea
            rows={8}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Synthesize thoughts, write markdown notes, or paste code snippets..."
            className="w-full px-3 py-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 font-mono"
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
              className="w-full px-2.5 py-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
            >
              <option value="idea">Idea</option>
              <option value="architecture">Architecture</option>
              <option value="meeting">Meeting</option>
              <option value="journal">Journal</option>
              <option value="resource">Resource</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Context Scope
            </label>
            <select
              value={context}
              onChange={(e) => setContext(e.target.value as any)}
              className="w-full px-2.5 py-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
            >
              <option value="work">Work</option>
              <option value="personal">Personal</option>
              <option value="learning">Learning</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Link to Project
            </label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full px-2.5 py-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
            >
              <option value="">No Project</option>
              {data.projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-6 pt-1">
          <label className="flex items-center gap-2 text-xs text-neutral-700 dark:text-neutral-300 cursor-pointer">
            <input
              type="checkbox"
              checked={isPinned}
              onChange={(e) => setIsPinned(e.target.checked)}
              className="rounded-sm border-neutral-300"
            />
            <span>Pin note to top</span>
          </label>

          <label className="flex items-center gap-2 text-xs text-neutral-700 dark:text-neutral-300 cursor-pointer">
            <input
              type="checkbox"
              checked={isFavorite}
              onChange={(e) => setIsFavorite(e.target.checked)}
              className="rounded-sm border-neutral-300"
            />
            <span>Mark as favorite</span>
          </label>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-neutral-100 dark:border-neutral-800">
          {noteToEdit ? (
            <button
              type="button"
              onClick={handleDelete}
              className="text-xs text-rose-500 hover:text-rose-700 flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Note</span>
            </button>
          ) : <div />}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-medium text-neutral-600 hover:text-neutral-800 dark:text-neutral-400 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white rounded-lg transition-colors shadow-xs cursor-pointer"
            >
              {noteToEdit ? 'Save Changes' : 'Create Note'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
