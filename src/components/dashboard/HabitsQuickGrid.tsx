import React from 'react';
import { useLifeOS } from '../../context/LifeOSContext';
import { getTodayDateString, calculateHabitStreaks, getPastDates, formatShortDate } from '../../utils/dateUtils';
import { Check, Flame, ArrowRight } from 'lucide-react';

export function HabitsQuickGrid() {
  const { data, toggleHabitDate, setCurrentMode, openQuickAdd } = useLifeOS();
  const todayStr = getTodayDateString();
  const past5Days = getPastDates(5);

  return (
    <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-xs flex flex-col h-full">
      <div className="flex items-center justify-between pb-4 border-b border-neutral-100 dark:border-neutral-800/80 mb-4">
        <div>
          <h3 className="text-sm font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            Daily Habits & Streaks
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Micro-disciplines compounding daily.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openQuickAdd('habit')}
          className="text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
        >
          + Add
        </button>
      </div>

      <div className="flex-1 space-y-3">
        {data.habits.length === 0 ? (
          <div className="py-8 text-center text-xs text-neutral-400 dark:text-neutral-500">
            No habits configured yet.
          </div>
        ) : (
          data.habits.map((habit) => {
            const isCompletedToday = !!habit.history[todayStr];
            const streaks = calculateHabitStreaks(habit.history, habit.frequency);

            return (
              <div
                key={habit.id}
                className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-neutral-100 dark:border-neutral-800/80 bg-neutral-50/40 dark:bg-neutral-900/40 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: habit.color }}
                    />
                    <span className="text-xs font-medium text-neutral-900 dark:text-neutral-100 truncate">
                      {habit.name}
                    </span>
                  </div>

                  {/* Past 5 days mini dots */}
                  <div className="mt-2 flex items-center gap-1.5">
                    {past5Days.map((d) => {
                      const done = !!habit.history[d];
                      return (
                        <div
                          key={d}
                          title={`${formatShortDate(d)}: ${done ? 'Completed' : 'Missed'}`}
                          className={`w-3.5 h-3.5 rounded-xs flex items-center justify-center text-[8px] transition-colors ${
                            done
                              ? 'bg-emerald-500 text-white font-bold'
                              : 'bg-neutral-200 dark:bg-neutral-800 text-transparent'
                          }`}
                        >
                          {done && '✓'}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {/* Streak Count */}
                  <div
                    className="flex items-center gap-1 text-xs font-mono tabular-nums text-amber-600 dark:text-amber-400"
                    title={`Current streak: ${streaks.currentStreak} days`}
                  >
                    <Flame className="w-3.5 h-3.5 fill-current" />
                    <span>{streaks.currentStreak}d</span>
                  </div>

                  {/* Toggle today button */}
                  <button
                    type="button"
                    onClick={() => toggleHabitDate(habit.id, todayStr)}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center border transition-all cursor-pointer ${
                      isCompletedToday
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-400 hover:border-neutral-400'
                    }`}
                    title={isCompletedToday ? 'Mark as not completed today' : 'Mark as completed today'}
                  >
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800/80">
        <button
          type="button"
          onClick={() => setCurrentMode('habits')}
          className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors cursor-pointer"
        >
          <span>View monthly habit grid</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
