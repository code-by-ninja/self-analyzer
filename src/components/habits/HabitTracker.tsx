import React, { useState } from 'react';
import { useLifeOS } from '../../context/LifeOSContext';
import { calculateHabitStreaks, getPastDates, getTodayDateString, formatShortDate, formatDayOfWeek, isHabitScheduledOnDate } from '../../utils/dateUtils';
import { HabitModal } from './HabitModal';
import { EmptyState } from '../common/EmptyState';
import { ProgressBar } from '../common/ProgressBar';
import { Plus, Flame, Check, Edit2, TrendingUp, Award, Calendar } from 'lucide-react';
import { Habit } from '../../types';

export function HabitTracker() {
  const { data, toggleHabitDate, domainFilter } = useLifeOS();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [historyRange, setHistoryRange] = useState<14 | 30>(14);

  const todayStr = getTodayDateString();
  const pastDates = getPastDates(historyRange);

  const filteredHabits = data.habits.filter((h) => {
    if (domainFilter !== 'all' && h.context !== domainFilter) return false;
    return true;
  });

  const handleCreate = () => {
    setEditingHabit(null);
    setIsModalOpen(true);
  };

  const handleEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setIsModalOpen(true);
  };

  // High level habit stats
  const scheduledTodayHabits = filteredHabits.filter((habit) => isHabitScheduledOnDate(todayStr, habit.frequency));
  const totalHabits = scheduledTodayHabits.length;
  const completedToday = scheduledTodayHabits.filter((habit) => habit.history[todayStr] === true).length;
  const todayPercentage = totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0;

  const maxStreak = filteredHabits.reduce((max, h) => {
    const s = calculateHabitStreaks(h.history, h.frequency);
    return Math.max(max, s.currentStreak);
  }, 0);

  const avg30DayRate = totalHabits > 0
    ? Math.round(
        filteredHabits.reduce((acc, h) => {
          const s = calculateHabitStreaks(h.history, h.frequency);
          return acc + s.completionRateLast30Days;
        }, 0) / totalHabits
      )
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Habit Mastery & Daily Consistency
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Track daily rituals, compound positive feedback loops, and monitor long-term adherence.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreate}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white rounded-lg transition-colors shadow-xs cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>New Habit</span>
        </button>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xs">
          <div className="flex items-center justify-between text-xs text-neutral-500 mb-2">
            <span>Today's Completion</span>
            <Check className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-neutral-900 dark:text-neutral-100 mb-2">
            {completedToday}/{totalHabits} <span className="text-sm font-normal text-neutral-400">({todayPercentage}%)</span>
          </div>
          <ProgressBar value={todayPercentage} color="#10B981" heightClass="h-1.5" />
        </div>

        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xs">
          <div className="flex items-center justify-between text-xs text-neutral-500 mb-2">
            <span>Longest Active Streak</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-neutral-900 dark:text-neutral-100 mb-1">
            {maxStreak} <span className="text-sm font-normal text-neutral-400">consecutive days</span>
          </div>
          <p className="text-[11px] text-neutral-400">
            Keep momentum alive by completing today's checklist.
          </p>
        </div>

        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xs">
          <div className="flex items-center justify-between text-xs text-neutral-500 mb-2">
            <span>30-Day Adherence</span>
            <TrendingUp className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-neutral-900 dark:text-neutral-100 mb-2">
            {avg30DayRate}%
          </div>
          <ProgressBar value={avg30DayRate} color="#3B82F6" heightClass="h-1.5" />
        </div>
      </div>

      {filteredHabits.length === 0 ? (
        <EmptyState
          icon={Flame}
          title="No habits configured"
          description="Design clear daily micro-actions to begin tracking your streaks."
          actionLabel="Create First Habit"
          onAction={handleCreate}
        />
      ) : (
        /* Habit Matrix Table */
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 overflow-hidden shadow-xs">
          {/* Header of Table */}
          <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
                Consistency Matrix
              </h3>
              <p className="text-xs text-neutral-500">
                Click any day square to toggle completion history.
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-lg">
              <button
                type="button"
                onClick={() => setHistoryRange(14)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                  historyRange === 14
                    ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs'
                    : 'text-neutral-500 hover:text-neutral-800 dark:text-neutral-400'
                }`}
              >
                14 Days
              </button>
              <button
                type="button"
                onClick={() => setHistoryRange(30)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                  historyRange === 30
                    ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs'
                    : 'text-neutral-500 hover:text-neutral-800 dark:text-neutral-400'
                }`}
              >
                30 Days
              </button>
            </div>
          </div>

          {/* Matrix Grid */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-850 text-neutral-400 font-mono text-[11px]">
                  <th className="py-3 px-4 font-semibold text-neutral-600 dark:text-neutral-300 min-w-[200px]">
                    Habit Routine
                  </th>
                  <th className="py-3 px-2 text-center w-16">Streak</th>
                  <th className="py-3 px-2 text-center w-16">Today</th>
                  <th className="py-3 px-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {pastDates.map((d) => (
                        <div
                          key={d}
                          title={d}
                          className="w-5 text-center text-[10px] truncate"
                        >
                          {formatDayOfWeek(d)[0]}
                        </div>
                      ))}
                    </div>
                  </th>
                  <th className="py-3 px-3 text-right w-16">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/80">
                {filteredHabits.map((habit) => {
                  const streaks = calculateHabitStreaks(habit.history, habit.frequency);
                  const isDoneToday = !!habit.history[todayStr];

                  return (
                    <tr
                      key={habit.id}
                      className="hover:bg-neutral-50/60 dark:hover:bg-neutral-850/50 transition-colors"
                    >
                      {/* Name & Category */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: habit.color }}
                          />
                          <div>
                            <div className="font-semibold text-neutral-900 dark:text-neutral-100">
                              {habit.name}
                            </div>
                            <div className="text-[11px] text-neutral-400">
                              {habit.targetCount} {habit.unit} · {habit.frequency}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Streak */}
                      <td className="py-3 px-2 text-center">
                        <div className="inline-flex items-center gap-1 font-mono font-bold text-amber-600 dark:text-amber-400">
                          <Flame className="w-3.5 h-3.5 fill-current" />
                          <span>{streaks.currentStreak}</span>
                        </div>
                      </td>

                      {/* Today Checkbox */}
                      <td className="py-3 px-2 text-center">
                        <button
                          type="button"
                          onClick={() => toggleHabitDate(habit.id, todayStr)}
                          className={`w-6 h-6 rounded-md inline-flex items-center justify-center border transition-all cursor-pointer ${
                            isDoneToday
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-transparent hover:border-neutral-500'
                          }`}
                          title="Toggle today"
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </button>
                      </td>

                      {/* Past Dates Grid */}
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {pastDates.map((dateStr) => {
                            const isDone = !!habit.history[dateStr];
                            const isDateToday = dateStr === todayStr;

                            return (
                              <button
                                key={dateStr}
                                type="button"
                                onClick={() => toggleHabitDate(habit.id, dateStr)}
                                title={`${formatShortDate(dateStr)}: ${isDone ? 'Completed' : 'Missed'}`}
                                className={`w-5 h-5 rounded-xs transition-all cursor-pointer flex items-center justify-center text-[9px] ${
                                  isDone
                                    ? 'bg-emerald-500 hover:bg-emerald-600 text-white font-bold'
                                    : 'bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-transparent'
                                } ${isDateToday ? 'ring-1 ring-neutral-400 dark:ring-neutral-500' : ''}`}
                              >
                                {isDone ? '✓' : ''}
                              </button>
                            );
                          })}
                        </div>
                      </td>

                      {/* Edit */}
                      <td className="py-3 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleEdit(habit)}
                          className="p-1.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded-md transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      <HabitModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        habitToEdit={editingHabit}
      />
    </div>
  );
}
