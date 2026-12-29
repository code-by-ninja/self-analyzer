import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Goal, GoalMilestone, GoalTimeframe } from '../../types';
import { useLifeOS } from '../../context/LifeOSContext';
import { getTodayDateString } from '../../utils/dateUtils';
import { Plus, Trash2 } from 'lucide-react';

interface GoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  goalToEdit?: Goal | null;
}

export function GoalModal({ isOpen, onClose, goalToEdit }: GoalModalProps) {
  const { addGoal, updateGoal, deleteGoal, domainFilter } = useLifeOS();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [timeframe, setTimeframe] = useState<GoalTimeframe>('quarterly');
  const [targetYear, setTargetYear] = useState<number>(2026);
  const [quarter, setQuarter] = useState<'Q1' | 'Q2' | 'Q3' | 'Q4'>('Q4');
  const [category, setCategory] = useState<Goal['category']>('career');
  const [context, setContext] = useState<'work' | 'personal' | 'learning'>('work');
  const [targetDate, setTargetDate] = useState(getTodayDateString());
  const [milestones, setMilestones] = useState<GoalMilestone[]>([]);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');

  useEffect(() => {
    if (goalToEdit) {
      setTitle(goalToEdit.title);
      setDescription(goalToEdit.description);
      setTimeframe(goalToEdit.timeframe);
      setTargetYear(goalToEdit.targetYear);
      setQuarter(goalToEdit.quarter || 'Q4');
      setCategory(goalToEdit.category);
      setContext(goalToEdit.context);
      setTargetDate(goalToEdit.targetDate || getTodayDateString());
      setMilestones(goalToEdit.milestones || []);
    } else {
      setTitle('');
      setDescription('');
      setTimeframe('quarterly');
      setTargetYear(2026);
      setQuarter('Q4');
      setCategory('career');
      setContext(domainFilter === 'all' ? 'work' : domainFilter);
      setTargetDate(getTodayDateString());
      setMilestones([]);
    }
  }, [goalToEdit, isOpen, domainFilter]);

  const handleAddMilestone = () => {
    if (!newMilestoneTitle.trim()) return;
    setMilestones([
      ...milestones,
      {
        id: `gm-${Date.now()}`,
        title: newMilestoneTitle.trim(),
        completed: false,
      },
    ]);
    setNewMilestoneTitle('');
  };

  const handleRemoveMilestone = (id: string) => {
    setMilestones(milestones.filter((m) => m.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const completedCount = milestones.filter((m) => m.completed).length;
    const progress = milestones.length > 0 ? Math.round((completedCount / milestones.length) * 100) : 0;

    if (goalToEdit) {
      updateGoal(goalToEdit.id, {
        title: title.trim(),
        description: description.trim(),
        timeframe,
        targetYear: Number(targetYear),
        quarter: timeframe === 'quarterly' ? quarter : undefined,
        category,
        context,
        targetDate: targetDate || undefined,
        milestones,
        progress: goalToEdit.progress > 0 && milestones.length === 0 ? goalToEdit.progress : progress,
      });
    } else {
      addGoal({
        title: title.trim(),
        description: description.trim(),
        timeframe,
        targetYear: Number(targetYear),
        quarter: timeframe === 'quarterly' ? quarter : undefined,
        category,
        context,
        targetDate: targetDate || undefined,
        milestones,
        progress,
        status: 'in_progress',
      });
    }

    onClose();
  };

  const handleDelete = () => {
    if (goalToEdit) {
      deleteGoal(goalToEdit.id);
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={goalToEdit ? 'Edit Goal' : 'Define Goal & Milestone'}
      description="Connect long-term vision to quarterly and monthly execution."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
            Goal Statement *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Complete Aura 2.0 Design System Adoption"
            className="w-full px-3 py-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
            autoFocus
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
            Strategy & Target Outcome
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Specific measurable outcomes and why this matters..."
            className="w-full px-3 py-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Timeframe
            </label>
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value as GoalTimeframe)}
              className="w-full px-2.5 py-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
            >
              <option value="vision">Life Vision</option>
              <option value="yearly">Yearly Goal</option>
              <option value="quarterly">Quarterly Goal</option>
              <option value="monthly">Monthly Goal</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
              className="w-full px-2.5 py-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
            >
              <option value="career">Career</option>
              <option value="health">Health</option>
              <option value="growth">Growth</option>
              <option value="wealth">Wealth</option>
              <option value="creative">Creative</option>
              <option value="relationships">Relationships</option>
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

        {timeframe === 'quarterly' && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Quarter
              </label>
              <select
                value={quarter}
                onChange={(e) => setQuarter(e.target.value as any)}
                className="w-full px-2.5 py-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
              >
                <option value="Q1">Q1</option>
                <option value="Q2">Q2</option>
                <option value="Q3">Q3</option>
                <option value="Q4">Q4</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Target Year
              </label>
              <input
                type="number"
                value={targetYear}
                onChange={(e) => setTargetYear(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
              />
            </div>
          </div>
        )}

        {/* Milestones */}
        <div>
          <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
            Key Results / Milestones
          </label>
          <div className="space-y-1.5 mb-2">
            {milestones.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between p-2 rounded-lg bg-neutral-50 dark:bg-neutral-800 border border-neutral-100 dark:border-neutral-700 text-xs"
              >
                <span>{m.title}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveMilestone(m.id)}
                  className="text-neutral-400 hover:text-rose-500"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newMilestoneTitle}
              onChange={(e) => setNewMilestoneTitle(e.target.value)}
              placeholder="Add key milestone..."
              className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
            />
            <button
              type="button"
              onClick={handleAddMilestone}
              className="px-3 py-1.5 text-xs font-medium bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 rounded-lg text-neutral-700 dark:text-neutral-200"
            >
              Add
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-neutral-100 dark:border-neutral-800">
          {goalToEdit ? (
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
              {goalToEdit ? 'Save Changes' : 'Create Goal'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
