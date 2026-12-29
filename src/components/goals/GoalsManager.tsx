import React, { useState } from 'react';
import { useLifeOS } from '../../context/LifeOSContext';
import { Goal, GoalTimeframe } from '../../types';
import { ProgressBar } from '../common/ProgressBar';
import { GoalModal } from './GoalModal';
import { EmptyState } from '../common/EmptyState';
import { Plus, Target, Check, Edit2, Trash2, Compass, Award, Calendar } from 'lucide-react';

export function GoalsManager() {
  const { data, toggleGoalMilestone, domainFilter } = useLifeOS();

  const [activeTab, setActiveTab] = useState<GoalTimeframe | 'all'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  const filteredGoals = data.goals.filter((g) => {
    if (domainFilter !== 'all' && g.context !== domainFilter) return false;
    if (activeTab !== 'all' && g.timeframe !== activeTab) return false;
    return true;
  });

  const handleCreate = () => {
    setEditingGoal(null);
    setIsModalOpen(true);
  };

  const handleEdit = (goal: Goal) => {
    setEditingGoal(goal);
    setIsModalOpen(true);
  };

  // Group goals by timeframe
  const visionGoals = filteredGoals.filter((g) => g.timeframe === 'vision');
  const yearlyGoals = filteredGoals.filter((g) => g.timeframe === 'yearly');
  const quarterlyGoals = filteredGoals.filter((g) => g.timeframe === 'quarterly');
  const monthlyGoals = filteredGoals.filter((g) => g.timeframe === 'monthly');

  const renderGoalCard = (goal: Goal) => {
    const milestones = goal.milestones || [];
    const completedMilestones = milestones.filter((m) => m.completed).length;

    return (
      <div
        key={goal.id}
        className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 shadow-xs hover:border-neutral-300 dark:hover:border-neutral-700 transition-all"
      >
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
              {goal.category}
            </span>
            <span className="text-[11px] text-neutral-400 font-mono">
              {goal.quarter ? `${goal.quarter} ` : ''}{goal.targetYear}
            </span>
          </div>

          <button
            type="button"
            onClick={() => handleEdit(goal)}
            className="p-1 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded-md transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
        </div>

        <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 mb-1.5">
          {goal.title}
        </h3>

        <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-4 line-clamp-2">
          {goal.description}
        </p>

        {/* Milestones checklist */}
        {milestones.length > 0 && (
          <div className="mb-4 space-y-1.5 bg-neutral-50 dark:bg-neutral-800/40 p-2.5 rounded-lg border border-neutral-100 dark:border-neutral-800/60">
            <div className="text-[10px] uppercase font-semibold text-neutral-400 mb-1">
              Key Results ({completedMilestones}/{milestones.length})
            </div>
            {milestones.map((m) => (
              <div
                key={m.id}
                onClick={() => toggleGoalMilestone(goal.id, m.id)}
                className="flex items-center gap-2 text-xs cursor-pointer group"
              >
                <div
                  className={`w-3.5 h-3.5 rounded-xs border flex items-center justify-center shrink-0 ${
                    m.completed
                      ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 border-neutral-900 dark:border-white'
                      : 'border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800'
                  }`}
                >
                  {m.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </div>
                <span
                  className={`truncate ${
                    m.completed
                      ? 'line-through text-neutral-400 dark:text-neutral-500'
                      : 'text-neutral-700 dark:text-neutral-300 group-hover:text-neutral-900 dark:group-hover:text-white'
                  }`}
                >
                  {m.title}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Progress Bar */}
        <div>
          <div className="flex items-center justify-between text-xs font-mono text-neutral-500 mb-1">
            <span>Progress</span>
            <span className="font-semibold text-neutral-800 dark:text-neutral-200">{goal.progress}%</span>
          </div>
          <ProgressBar value={goal.progress} color="#3B82F6" heightClass="h-1.5" />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Goals & Strategic Hierarchy
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Align daily actions and weekly projects with long-range life vision.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreate}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white rounded-lg transition-colors shadow-xs cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>New Goal</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-800/80 rounded-xl overflow-x-auto w-fit">
        {[
          { id: 'all', label: 'All Horizons' },
          { id: 'vision', label: 'Life Vision' },
          { id: 'yearly', label: 'Yearly' },
          { id: 'quarterly', label: 'Quarterly' },
          { id: 'monthly', label: 'Monthly' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs'
                : 'text-neutral-500 hover:text-neutral-800 dark:text-neutral-400'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filteredGoals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No goals defined yet"
          description="Establish your strategic goals to bring clarity and direction to your daily workflow."
          actionLabel="Create Goal"
          onAction={handleCreate}
        />
      ) : (
        <div className="space-y-8">
          {/* Vision Section */}
          {(activeTab === 'all' || activeTab === 'vision') && visionGoals.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Compass className="w-4 h-4 text-purple-500" />
                <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  Long-Term Life Vision & North Stars
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {visionGoals.map(renderGoalCard)}
              </div>
            </div>
          )}

          {/* Yearly Section */}
          {(activeTab === 'all' || activeTab === 'yearly') && yearlyGoals.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Award className="w-4 h-4 text-blue-500" />
                <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  Annual Focus (2026)
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {yearlyGoals.map(renderGoalCard)}
              </div>
            </div>
          )}

          {/* Quarterly Section */}
          {(activeTab === 'all' || activeTab === 'quarterly') && quarterlyGoals.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Calendar className="w-4 h-4 text-emerald-500" />
                <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  Quarterly Objectives & Key Results
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {quarterlyGoals.map(renderGoalCard)}
              </div>
            </div>
          )}

          {/* Monthly Section */}
          {(activeTab === 'all' || activeTab === 'monthly') && monthlyGoals.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Target className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  Monthly Sprints
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {monthlyGoals.map(renderGoalCard)}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Goal Modal */}
      <GoalModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        goalToEdit={editingGoal}
      />
    </div>
  );
}
