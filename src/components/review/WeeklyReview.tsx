import React, { useState } from 'react';
import { useLifeOS } from '../../context/LifeOSContext';
import {
  format,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  parseISO,
} from 'date-fns';
import {
  CheckCircle2,
  Clock,
  Flame,
  TrendingUp,
  Award,
  AlertCircle,
  FolderKanban,
  Check,
  Save,
  Calendar,
} from 'lucide-react';
import { ProgressBar } from '../common/ProgressBar';

export function WeeklyReview() {
  const { data, saveWeeklyReview } = useLifeOS();

  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(today, { weekStartsOn: 1 });
  const weekStartStr = format(weekStart, 'yyyy-MM-dd');

  // Form states for current review
  const [reflection, setReflection] = useState('');
  const [wins, setWins] = useState('');
  const [challenges, setChallenges] = useState('');
  const [priority1, setPriority1] = useState('');
  const [priority2, setPriority2] = useState('');
  const [priority3, setPriority3] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Compute live data for the current Monday-to-Sunday week
  const completedTasksThisWeek = data.tasks.filter((t) => {
    if (t.status === 'completed' && t.completedAt) {
      const d = parseISO(t.completedAt);
      return d >= weekStart && d <= weekEnd;
    }
    return false;
  });

  const incompleteTasks = data.tasks.filter((t) => t.status !== 'completed');

  const focusMinutesThisWeek = data.focusSessions.filter((s) => {
    const d = parseISO(s.timestamp);
    return d >= weekStart && d <= weekEnd && s.completed && s.mode !== 'pomodoro_break';
  }).reduce((acc, s) => acc + s.durationMinutes, 0);

  // Score only the days elapsed in the current Monday-to-today review period.
  const reviewDays = eachDayOfInterval({ start: weekStart, end: today });
  let totalHabitSlots = 0;
  let habitHits = 0;
  data.habits.forEach((habit) => {
    const expectedDays = reviewDays.filter((day) => {
      const weekday = day.getDay(); // 0 = Sunday, 6 = Saturday
      if (habit.frequency === 'weekdays') return weekday >= 1 && weekday <= 5;
      if (habit.frequency === 'weekends') return weekday === 0 || weekday === 6;
      return true;
    });
    const expectedCount = habit.frequency === '3_times_week'
      ? Math.min(3, Math.ceil((reviewDays.length * 3) / 7))
      : expectedDays.length;
    totalHabitSlots += expectedCount;
    const daysToCount = habit.frequency === '3_times_week' ? reviewDays : expectedDays;
    habitHits += daysToCount.filter((day) => habit.history[format(day, 'yyyy-MM-dd')] === true).length;
  });
  const habitScore = totalHabitSlots > 0 ? Math.min(100, Math.round((habitHits / totalHabitSlots) * 100)) : 0;

  const handleSaveReview = (e: React.FormEvent) => {
    e.preventDefault();
    const priorities = [priority1, priority2, priority3].map((value) => value.trim()).filter(Boolean);
    const hasReflection = [reflection, wins, challenges, ...priorities].some((value) => value.trim().length > 0);
    if (!hasReflection) {
      setSaveError('Write at least one reflection, win, challenge, or priority before saving.');
      return;
    }
    setSaveError(null);

    saveWeeklyReview({
      weekStartDate: weekStartStr,
      reflection: reflection.trim(),
      wins: wins.trim(),
      challenges: challenges.trim(),
      nextWeekPriorities: priorities,
      metricsSnapshot: {
        tasksCompleted: completedTasksThisWeek.length,
        focusMinutes: focusMinutesThisWeek,
        habitScore,
      },
    });

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Weekly Productivity Review & Alignment
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Review for the week of {format(weekStart, 'MMM d')} – {format(weekEnd, 'MMM d, yyyy')}.
          </p>
        </div>

        {isSaved && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 rounded-lg border border-emerald-200 dark:border-emerald-800">
            <Check className="w-3.5 h-3.5" />
            <span>Review logged to archive!</span>
          </div>
        )}
      </div>

      {/* Actual Application Metrics Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xs">
          <div className="flex items-center justify-between text-xs text-neutral-500 mb-1">
            <span>Tasks Finished</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-neutral-900 dark:text-neutral-100">
            {completedTasksThisWeek.length}
          </div>
          <span className="text-[11px] text-neutral-400 mt-1 block">
            {incompleteTasks.length} pending in queue
          </span>
        </div>

        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xs">
          <div className="flex items-center justify-between text-xs text-neutral-500 mb-1">
            <span>Deep Work Logged</span>
            <Clock className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-neutral-900 dark:text-neutral-100">
            {focusMinutesThisWeek}m
          </div>
          <span className="text-[11px] text-neutral-400 mt-1 block">
            {(focusMinutesThisWeek / 60).toFixed(1)} focus hours
          </span>
        </div>

        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xs">
          <div className="flex items-center justify-between text-xs text-neutral-500 mb-1">
            <span>Habit Consistency</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-neutral-900 dark:text-neutral-100">
            {habitScore}%
          </div>
          <ProgressBar value={habitScore} color="#F59E0B" heightClass="h-1" />
        </div>

        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xs">
          <div className="flex items-center justify-between text-xs text-neutral-500 mb-1">
            <span>Active Projects</span>
            <FolderKanban className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-neutral-900 dark:text-neutral-100">
            {data.projects.filter((p) => p.status === 'in_progress').length}
          </div>
          <span className="text-[11px] text-neutral-400 mt-1 block">
            Currently marked as in progress
          </span>
        </div>
      </div>

      {/* Structured Review Form */}
      <form onSubmit={handleSaveReview} className="space-y-6">
        {saveError && (
          <p role="alert" className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
            {saveError}
          </p>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Wins & Accomplishments */}
          <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xs">
            <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-neutral-900 dark:text-neutral-100">
              <Award className="w-4 h-4 text-emerald-500" />
              <span>1. Wins & Core Accomplishments</span>
            </div>
            <p className="text-[11px] text-neutral-400 mb-2">
              What meaningful milestones, code breakthroughs, or personal victories occurred this week?
            </p>
            <textarea
              rows={3}
              value={wins}
              onChange={(e) => setWins(e.target.value)}
              placeholder="e.g., Delivered the token specification on time; stayed disciplined with morning workouts..."
              className="w-full p-2.5 text-xs rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 focus:outline-hidden"
            />
          </div>

          {/* Friction & Bottlenecks */}
          <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xs">
            <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-neutral-900 dark:text-neutral-100">
              <AlertCircle className="w-4 h-4 text-amber-500" />
              <span>2. Challenges & Attention Residue</span>
            </div>
            <p className="text-[11px] text-neutral-400 mb-2">
              Where did attention leak? What meetings or interruptions caused unnecessary friction?
            </p>
            <textarea
              rows={3}
              value={challenges}
              onChange={(e) => setChallenges(e.target.value)}
              placeholder="e.g., Got pulled into impromptu Slack threads on Wednesday afternoon..."
              className="w-full p-2.5 text-xs rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 focus:outline-hidden"
            />
          </div>
        </div>

        {/* General Reflection */}
        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xs">
          <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-neutral-900 dark:text-neutral-100">
            <TrendingUp className="w-4 h-4 text-blue-500" />
            <span>3. Executive Synthesis & Qualitative Notes</span>
          </div>
          <textarea
            rows={3}
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            placeholder="High-level synthesis on overall energy levels, craft quality, and trajectory..."
            className="w-full p-2.5 text-xs rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 focus:outline-hidden"
          />
        </div>

        {/* Next Week's Top 3 Outcomes */}
        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xs">
          <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 mb-1">
            4. Next Week's Top 3 Non-Negotiable Outcomes
          </div>
          <p className="text-[11px] text-neutral-400 mb-3">
            If you only accomplish these three objectives next week, the week will be a decisive win.
          </p>

          <div className="space-y-2.5">
            <input
              type="text"
              value={priority1}
              onChange={(e) => setPriority1(e.target.value)}
              placeholder="Priority 1: e.g., Ship Aura Design System token compiler v2"
              className="w-full px-3 py-2 text-xs rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
            />
            <input
              type="text"
              value={priority2}
              onChange={(e) => setPriority2(e.target.value)}
              placeholder="Priority 2: e.g., Finish Chapter 4 exercises on KV caching"
              className="w-full px-3 py-2 text-xs rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
            />
            <input
              type="text"
              value={priority3}
              onChange={(e) => setPriority3(e.target.value)}
              placeholder="Priority 3: e.g., Maintain 10:30 PM sleep wind-down protocol every night"
              className="w-full px-3 py-2 text-xs rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Weekly Review Record</span>
          </button>
        </div>
      </form>

      {/* Historical Review Archives */}
      {data.weeklyReviews.length > 0 && (
        <div className="mt-8 pt-8 border-t border-neutral-200 dark:border-neutral-800">
          <h3 className="text-sm font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 mb-4">
            Archived Weekly Reviews ({data.weeklyReviews.length})
          </h3>

          <div className="space-y-4">
            {data.weeklyReviews.map((rev) => (
              <div
                key={rev.id}
                className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900"
              >
                <div className="flex items-center justify-between text-xs pb-3 border-b border-neutral-100 dark:border-neutral-800/80 mb-3">
                  <div className="flex items-center gap-2 font-mono font-semibold text-neutral-800 dark:text-neutral-200">
                    <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                    <span>Week of {rev.weekStartDate}</span>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-[11px] text-neutral-500">
                    <span>{rev.metricsSnapshot.tasksCompleted} tasks</span>
                    <span>·</span>
                    <span>{rev.metricsSnapshot.focusMinutes}m focus</span>
                    <span>·</span>
                    <span>{rev.metricsSnapshot.habitScore}% habits</span>
                  </div>
                </div>

                <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-3">
                  {rev.reflection}
                </p>

                {rev.nextWeekPriorities && rev.nextWeekPriorities.length > 0 && (
                  <div className="text-[11px] text-neutral-500 space-y-1">
                    <span className="font-semibold text-neutral-700 dark:text-neutral-300">Set Priorities:</span>
                    <ul className="list-disc list-inside pl-1 space-y-0.5">
                      {rev.nextWeekPriorities.map((p, i) => (
                        <li key={i}>{p}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
