import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Habit } from '../../types';
import { useLifeOS } from '../../context/LifeOSContext';
import { Trash2 } from 'lucide-react';

interface HabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  habitToEdit?: Habit | null;
}

export function HabitModal({ isOpen, onClose, habitToEdit }: HabitModalProps) {
  const { addHabit, updateHabit, deleteHabit, domainFilter } = useLifeOS();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Habit['category']>('productivity');
  const [context, setContext] = useState<'personal' | 'work' | 'learning'>('personal');
  const [frequency, setFrequency] = useState<Habit['frequency']>('daily');
  const [targetCount, setTargetCount] = useState<number>(30);
  const [unit, setUnit] = useState('mins');
  const [color, setColor] = useState('#3B82F6');

  useEffect(() => {
    if (habitToEdit) {
      setName(habitToEdit.name);
      setDescription(habitToEdit.description || '');
      setCategory(habitToEdit.category);
      setContext(habitToEdit.context);
      setFrequency(habitToEdit.frequency);
      setTargetCount(habitToEdit.targetCount);
      setUnit(habitToEdit.unit);
      setColor(habitToEdit.color);
    } else {
      setName('');
      setDescription('');
      setCategory('productivity');
      setContext(domainFilter === 'all' ? 'personal' : domainFilter);
      setFrequency('daily');
      setTargetCount(30);
      setUnit('mins');
      setColor('#3B82F6');
    }
  }, [habitToEdit, isOpen, domainFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (habitToEdit) {
      updateHabit(habitToEdit.id, {
        name: name.trim(),
        description: description.trim() || undefined,
        category,
        context,
        frequency,
        targetCount: Number(targetCount) || 1,
        unit: unit || 'times',
        color,
      });
    } else {
      addHabit({
        name: name.trim(),
        description: description.trim() || undefined,
        category,
        context,
        frequency,
        targetCount: Number(targetCount) || 1,
        unit: unit || 'times',
        color,
      });
    }

    onClose();
  };

  const handleDelete = () => {
    if (habitToEdit) {
      deleteHabit(habitToEdit.id);
      onClose();
    }
  };

  const colors = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EC4899', '#06B6D4'];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={habitToEdit ? 'Edit Habit' : 'Build Daily Habit'}
      description="Design a sustainable daily routine with clear metrics."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
            Habit Routine *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Morning Mindfulness & Stillness"
            className="w-full px-3 py-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
            autoFocus
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
            Why It Matters / Trigger Cue
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g., After pouring morning water, sit for 15 minutes before opening email..."
            className="w-full px-3 py-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
              className="w-full px-2.5 py-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
            >
              <option value="productivity">Productivity</option>
              <option value="health">Health</option>
              <option value="mindset">Mindset</option>
              <option value="fitness">Fitness</option>
              <option value="learning">Learning</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Frequency
            </label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as any)}
              className="w-full px-2.5 py-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
            >
              <option value="daily">Daily</option>
              <option value="weekdays">Weekdays Only</option>
              <option value="weekends">Weekends Only</option>
              <option value="3_times_week">3 Times / Week</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Target Count
            </label>
            <input
              type="number"
              min={1}
              value={targetCount}
              onChange={(e) => setTargetCount(Number(e.target.value))}
              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Unit of Measurement
            </label>
            <input
              type="text"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="mins, pages, glasses"
              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
            Color Indicator
          </label>
          <div className="flex items-center gap-2">
            {colors.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`w-6 h-6 rounded-full transition-transform ${
                  color === c ? 'scale-110 ring-2 ring-offset-2 ring-neutral-400' : 'hover:scale-105'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-neutral-100 dark:border-neutral-800">
          {habitToEdit ? (
            <button
              type="button"
              onClick={handleDelete}
              className="text-xs text-rose-500 hover:text-rose-700 flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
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
              {habitToEdit ? 'Save Changes' : 'Create Habit'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
