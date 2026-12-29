import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { CalendarEvent } from '../../types';
import { useLifeOS } from '../../context/LifeOSContext';
import { getTodayDateString } from '../../utils/dateUtils';
import { Trash2 } from 'lucide-react';

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  eventToEdit?: CalendarEvent | null;
  defaultDate?: string;
}

export function EventModal({ isOpen, onClose, eventToEdit, defaultDate }: EventModalProps) {
  const { addEvent, updateEvent, deleteEvent, domainFilter } = useLifeOS();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState(defaultDate || getTodayDateString());
  const [startTime, setStartTime] = useState('10:00');
  const [endDate, setEndDate] = useState(defaultDate || getTodayDateString());
  const [endTime, setEndTime] = useState('11:00');
  const [isAllDay, setIsAllDay] = useState(false);
  const [category, setCategory] = useState<CalendarEvent['category']>('deep_work');
  const [context, setContext] = useState<'work' | 'personal' | 'learning'>('work');
  const [color, setColor] = useState('#3B82F6');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (eventToEdit) {
      setTitle(eventToEdit.title);
      setDescription(eventToEdit.description || '');
      setStartDate(eventToEdit.startDate);
      setStartTime(eventToEdit.startTime || '10:00');
      setEndDate(eventToEdit.endDate);
      setEndTime(eventToEdit.endTime || '11:00');
      setIsAllDay(eventToEdit.isAllDay);
      setCategory(eventToEdit.category);
      setContext(eventToEdit.context);
      setColor(eventToEdit.color);
      setFormError(null);
    } else {
      setTitle('');
      setDescription('');
      setStartDate(defaultDate || getTodayDateString());
      setStartTime('10:00');
      setEndDate(defaultDate || getTodayDateString());
      setEndTime('11:00');
      setIsAllDay(false);
      setCategory('deep_work');
      setContext(domainFilter === 'all' ? 'work' : domainFilter);
      setColor('#3B82F6');
      setFormError(null);
    }
  }, [eventToEdit, isOpen, defaultDate, domainFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (!startDate || !endDate) {
      setFormError('Choose both a start date and an end date.');
      return;
    }
    if (endDate < startDate) {
      setFormError('The end date cannot be before the start date.');
      return;
    }
    if (!isAllDay && endDate === startDate && endTime <= startTime) {
      setFormError('The end time must be later than the start time.');
      return;
    }
    setFormError(null);

    if (eventToEdit) {
      updateEvent(eventToEdit.id, {
        title: title.trim(),
        description: description.trim() || undefined,
        startDate,
        startTime: isAllDay ? undefined : startTime,
        endDate: endDate || startDate,
        endTime: isAllDay ? undefined : endTime,
        isAllDay,
        category,
        context,
        color,
      });
    } else {
      addEvent({
        title: title.trim(),
        description: description.trim() || undefined,
        startDate,
        startTime: isAllDay ? undefined : startTime,
        endDate: endDate || startDate,
        endTime: isAllDay ? undefined : endTime,
        isAllDay,
        category,
        context,
        color,
      });
    }

    onClose();
  };

  const handleDelete = () => {
    if (eventToEdit) {
      deleteEvent(eventToEdit.id);
      onClose();
    }
  };

  const colors = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EC4899', '#06B6D4'];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={eventToEdit ? 'Edit Event' : 'Schedule Event'}
      description="Add calendar meetings, deep work blocks, or wellness commitments."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {formError && (
          <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
            {formError}
          </div>
        )}
        <div>
          <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
            Event Title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Deep Work: Token Parser"
            className="w-full px-3 py-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
            autoFocus
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
            Description
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Agenda or location details..."
            className="w-full px-3 py-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
          />
        </div>

        <div className="flex items-center gap-2 mb-1">
          <input
            type="checkbox"
            id="allDayCheck"
            checked={isAllDay}
            onChange={(e) => setIsAllDay(e.target.checked)}
            className="w-4 h-4 rounded-sm border-neutral-300 text-neutral-900"
          />
          <label htmlFor="allDayCheck" className="text-xs text-neutral-700 dark:text-neutral-300 cursor-pointer">
            All-day Event
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Start Date
            </label>
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => {
                const nextDate = e.target.value;
                setStartDate(nextDate);
                if (endDate < nextDate) setEndDate(nextDate);
              }}
              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
            />
          </div>

          {!isAllDay && (
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Start Time
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              End Date
            </label>
            <input
              type="date"
              required
              min={startDate}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
            />
          </div>

          {!isAllDay && (
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                End Time
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
              />
            </div>
          )}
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
              <option value="deep_work">Deep Work</option>
              <option value="meeting">Meeting</option>
              <option value="personal">Personal</option>
              <option value="wellness">Wellness</option>
              <option value="deadline">Deadline</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Domain Context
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
          {eventToEdit ? (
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
              {eventToEdit ? 'Save Changes' : 'Schedule Event'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
