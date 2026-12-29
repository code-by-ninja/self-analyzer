import React from 'react';
import { useLifeOS } from '../../context/LifeOSContext';
import { getGreeting, getTodayDateString, format, isHabitScheduledOnDate } from '../../utils/dateUtils';
import { ProgressBar } from '../common/ProgressBar';
import { Timer, CheckSquare, Flame } from 'lucide-react';
import defaultAvatar from '../../assets/images/user_avatar_profile_1793690966854.jpg';

export function GreetingCard() {
  const { data, setCurrentMode, openQuickAdd } = useLifeOS();
  const todayStr = getTodayDateString();
  const { greeting } = getGreeting();

  // Calculate actual daily metrics
  const todayTasks = data.tasks.filter((t) => t.dueDate === todayStr);
  const completedTodayTasks = todayTasks.filter((t) => t.status === 'completed');
  const taskProgress = todayTasks.length > 0
    ? Math.round((completedTodayTasks.length / todayTasks.length) * 100)
    : 100;

  // Focus time logged today
  const focusTodayMinutes = data.focusSessions
    .filter((s) => s.timestamp.startsWith(todayStr) && s.completed && s.mode !== 'pomodoro_break')
    .reduce((acc, s) => acc + s.durationMinutes, 0);

  const focusProgress = Math.min(
    100,
    Math.round((focusTodayMinutes / (data.profile.dailyFocusGoalMinutes || 120)) * 100)
  );

  // Habits completed today
  const scheduledHabitsToday = data.habits.filter((habit) => isHabitScheduledOnDate(todayStr, habit.frequency));
  const totalHabits = scheduledHabitsToday.length;
  const completedHabitsToday = scheduledHabitsToday.filter((habit) => habit.history[todayStr] === true).length;
  const habitProgress = totalHabits > 0
    ? Math.round((completedHabitsToday / totalHabits) * 100)
    : 0;

  const formattedDate = format(new Date(), 'EEEE, MMMM d, yyyy');

  return (
    <div className="relative overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-xs">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="text-xs font-mono text-neutral-400 dark:text-neutral-500 uppercase tracking-wider mb-1">
            {formattedDate}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            {greeting}, {data.profile.name.split(' ')[0]}
          </h2>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400 max-w-xl">
            You have <span className="font-semibold text-neutral-800 dark:text-neutral-200">{todayTasks.length - completedTodayTasks.length} pending actions</span> today and have accumulated <span className="font-semibold text-neutral-800 dark:text-neutral-200">{focusTodayMinutes}m</span> of deep focus time.
          </p>
        </div>

        {/* Quick action shortcuts */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setCurrentMode('focus')}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100 transition-colors shadow-xs cursor-pointer whitespace-nowrap"
          >
            <Timer className="w-3.5 h-3.5" />
            <span>Start Focus Session</span>
          </button>
          <button
            type="button"
            onClick={() => openQuickAdd('task')}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-700/60 transition-colors cursor-pointer whitespace-nowrap"
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span>Add Task</span>
          </button>

          {/* Signed-in profile identity */}
          <div className="ml-1 flex items-center gap-2.5 pl-3 border-l border-white/20 min-w-0">
            <img
              src={data.profile.avatarUrl || defaultAvatar}
              alt={`${data.profile.name || 'User'} profile`}
              className="w-9 h-9 rounded-full object-cover ring-2 ring-white/30 shadow-sm shrink-0"
            />
            <div className="min-w-0 text-left">
              <div className="text-[10px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">Your profile</div>
              <div className="max-w-[112px] truncate text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                {data.profile.name || 'User'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Progress Tri-Metric Grid */}
      <div className="mt-6 pt-5 border-t border-neutral-100 dark:border-neutral-800/80 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        {/* Metric 1: Tasks */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5">
              <CheckSquare className="w-3.5 h-3.5 text-neutral-400" />
              <span>Today's Tasks</span>
            </span>
            <span className="font-mono tabular-nums font-semibold text-neutral-900 dark:text-neutral-100">
              {completedTodayTasks.length}/{todayTasks.length}
            </span>
          </div>
          <ProgressBar value={taskProgress} color="#3B82F6" heightClass="h-1.5" />
        </div>

        {/* Metric 2: Focus Time */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5">
              <Timer className="w-3.5 h-3.5 text-neutral-400" />
              <span>Deep Focus</span>
            </span>
            <span className="font-mono tabular-nums font-semibold text-neutral-900 dark:text-neutral-100">
              {focusTodayMinutes}/{data.profile.dailyFocusGoalMinutes}m
            </span>
          </div>
          <ProgressBar value={focusProgress} color="#8B5CF6" heightClass="h-1.5" />
        </div>

        {/* Metric 3: Habits */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-neutral-400" />
              <span>Daily Habits</span>
            </span>
            <span className="font-mono tabular-nums font-semibold text-neutral-900 dark:text-neutral-100">
              {completedHabitsToday}/{totalHabits}
            </span>
          </div>
          <ProgressBar value={habitProgress} color="#10B981" heightClass="h-1.5" />
        </div>
      </div>
    </div>
  );
}
