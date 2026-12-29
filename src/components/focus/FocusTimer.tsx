import React, { useState, useEffect, useRef } from 'react';
import { useLifeOS } from '../../context/LifeOSContext';
import { useTheme } from '../../context/ThemeContext';
import { soundEffects } from '../../utils/sound';
import { getTodayDateString } from '../../utils/dateUtils';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  CheckCircle2,
  Clock,
  Sparkles,
  CheckSquare,
  Maximize2,
  Eye,
  Flame,
} from 'lucide-react';

type TimerMode = 'pomodoro' | 'short_break' | 'long_break' | 'custom';

export function FocusTimer() {
  const { data, logFocusSession, toggleTaskCompleted } = useLifeOS();
  const { zenMode, setZenMode } = useTheme();

  // Mode durations in minutes
  const [timerMode, setTimerMode] = useState<TimerMode>('pomodoro');
  const [customMinutes, setCustomMinutes] = useState(45);
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');

  // Timer states
  const [isActive, setIsActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [totalDuration, setTotalDuration] = useState(25 * 60);
  const [ambientPlaying, setAmbientPlaying] = useState(false);

  // Drift-proof timer refs
  const endTimeRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<number | null>(null);

  // Set mode duration
  const setMode = (mode: TimerMode, customDuration?: number) => {
    setIsActive(false);
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    timerIntervalRef.current = null;
    endTimeRef.current = null;
    setTimerMode(mode);

    let mins = 25;
    if (mode === 'pomodoro') mins = 25;
    else if (mode === 'short_break') mins = 5;
    else if (mode === 'long_break') mins = 15;
    else if (mode === 'custom') mins = customDuration || customMinutes;

    setTimeLeft(mins * 60);
    setTotalDuration(mins * 60);
  };

  // Start timer
  const handleStart = () => {
    soundEffects.playTapSound();
    const duration = timeLeft > 0 ? timeLeft : totalDuration;
    setTimeLeft(duration);
    endTimeRef.current = Date.now() + duration * 1000;
    setIsActive(true);
  };

  // Pause timer
  const handlePause = () => {
    soundEffects.playTapSound();
    if (endTimeRef.current) {
      setTimeLeft(Math.max(0, Math.round((endTimeRef.current - Date.now()) / 1000)));
    }
    setIsActive(false);
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    timerIntervalRef.current = null;
    endTimeRef.current = null;
  };

  // Reset timer
  const handleReset = () => {
    setIsActive(false);
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    timerIntervalRef.current = null;
    endTimeRef.current = null;
    setTimeLeft(totalDuration);
  };

  // Timer tick with drift compensation
  useEffect(() => {
    if (isActive) {
      timerIntervalRef.current = window.setInterval(() => {
        if (!endTimeRef.current) return;
        const now = Date.now();
        const diff = Math.max(0, Math.round((endTimeRef.current - now) / 1000));
        setTimeLeft(diff);

        if (diff <= 0) {
          // Timer finished!
          if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
          setIsActive(false);
          soundEffects.playCompletionChime();

          // Log completed session
          const durationMins = Math.round(totalDuration / 60);
          const taskObj = data.tasks.find((t) => t.id === selectedTaskId);

          logFocusSession({
            taskId: selectedTaskId || undefined,
            taskTitle: taskObj?.title || undefined,
            durationMinutes: durationMins,
            mode: timerMode === 'pomodoro'
              ? 'pomodoro_work'
              : timerMode === 'custom'
              ? 'custom_deep_work'
              : 'pomodoro_break',
            completed: true,
            timestamp: new Date().toISOString(),
          });
        }
      }, 250);
    }

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isActive, totalDuration, selectedTaskId, timerMode, data.tasks, logFocusSession]);

  // Never leave ambient audio running after the focus view is closed.
  useEffect(() => () => {
    soundEffects.toggleAmbientNoise(false);
  }, []);

  // Handle ambient white/pink noise
  const toggleAmbient = () => {
    const nextState = !ambientPlaying;
    soundEffects.toggleAmbientNoise(nextState);
    setAmbientPlaying(nextState);
  };

  // Format MM:SS
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timeFormatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  // Progress percentage
  const progressPercent = totalDuration > 0
    ? Math.round(((totalDuration - timeLeft) / totalDuration) * 100)
    : 0;

  // Selected task
  const activeTask = data.tasks.find((t) => t.id === selectedTaskId);
  const pendingTasks = data.tasks.filter((t) => t.status !== 'completed');

  // Stats today
  const todayStr = getTodayDateString();
  const sessionsToday = data.focusSessions.filter(
    (s) => s.timestamp.startsWith(todayStr) && s.completed && s.mode !== 'pomodoro_break'
  );
  const totalFocusMinutesToday = sessionsToday.reduce((sum, s) => sum + s.durationMinutes, 0);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Deep Focus & Pomodoro Engine
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Eliminate cognitive fragmentation with structured, distraction-free work sprints.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Ambient noise generator */}
          <button
            type="button"
            onClick={toggleAmbient}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
              ambientPlaying
                ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 border-transparent shadow-xs'
                : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50'
            }`}
            title="Toggle soothing background stream noise"
          >
            {ambientPlaying ? <Volume2 className="w-3.5 h-3.5 animate-pulse" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{ambientPlaying ? 'Calm Rain Playing' : 'Ambient Sound'}</span>
          </button>

          {/* Zen Mode toggle */}
          <button
            type="button"
            onClick={() => setZenMode(!zenMode)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
              zenMode
                ? 'bg-neutral-200 dark:bg-neutral-700 text-neutral-900 dark:text-white'
                : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{zenMode ? 'Exit Zen' : 'Zen View'}</span>
          </button>
        </div>
      </div>

      {/* Main Focus Dashboard Panel */}
      <div className="relative overflow-hidden rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-8 sm:p-12 shadow-sm flex flex-col items-center justify-center text-center">
        {/* Mode Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-xl mb-8">
          {[
            { id: 'pomodoro', label: 'Pomodoro (25m)' },
            { id: 'short_break', label: 'Short Break (5m)' },
            { id: 'long_break', label: 'Long Break (15m)' },
            { id: 'custom', label: `Custom (${customMinutes}m)` },
          ].map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setMode(mode.id as TimerMode)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                timerMode === mode.id
                  ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-800 dark:text-neutral-400'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        {timerMode === 'custom' && !isActive && (
          <div className="mb-5 flex items-center justify-center gap-3">
            <label htmlFor="custom-focus-minutes" className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
              Custom duration
            </label>
            <input
              id="custom-focus-minutes"
              type="number"
              min={1}
              max={240}
              step={1}
              value={customMinutes}
              onChange={(event) => {
                const nextMinutes = Math.min(240, Math.max(1, Number(event.target.value) || 1));
                setCustomMinutes(nextMinutes);
                setTimeLeft(nextMinutes * 60);
                setTotalDuration(nextMinutes * 60);
              }}
              className="w-20 rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-center text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
            />
            <span className="text-xs text-neutral-500">minutes (1–240)</span>
          </div>
        )}

        {/* Task Assignment Selector */}
        <div className="mb-6 w-full max-w-md">
          <label className="block text-xs font-medium text-neutral-500 mb-1.5">
            Active Focus Target
          </label>
          <select
            value={selectedTaskId}
            onChange={(e) => setSelectedTaskId(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 text-center font-medium focus:outline-hidden"
          >
            <option value="">— General Deep Work (No Linked Task) —</option>
            {pendingTasks.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
        </div>

        {/* Big Tabular Numeric Display */}
        <div className="my-4">
          <div className="text-6xl sm:text-8xl font-black font-mono tabular-nums tracking-tighter text-neutral-900 dark:text-neutral-100 select-none">
            {timeFormatted}
          </div>
          <div className="mt-2 text-xs font-mono uppercase tracking-wider text-neutral-400">
            {isActive ? 'Session In Progress' : 'Ready to Focus'}
          </div>
        </div>

        {/* Circular / Linear Progress Bar */}
        <div className="w-full max-w-md my-4">
          <div className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-full h-2 overflow-hidden">
            <div
              className="h-full bg-neutral-900 dark:bg-neutral-100 transition-all duration-300 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Big Control Buttons */}
        <div className="flex items-center gap-4 mt-6">
          {!isActive ? (
            <button
              type="button"
              onClick={handleStart}
              className="flex items-center gap-2.5 px-8 py-3.5 text-sm font-semibold text-white bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white rounded-2xl shadow-md transition-all scale-100 hover:scale-102 active:scale-98 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Session</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePause}
              className="flex items-center gap-2.5 px-8 py-3.5 text-sm font-semibold text-neutral-900 dark:text-neutral-100 bg-neutral-200 dark:bg-neutral-700 hover:bg-neutral-300 dark:hover:bg-neutral-600 rounded-2xl shadow-xs transition-all cursor-pointer"
            >
              <Pause className="w-4 h-4 fill-current" />
              <span>Pause</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleReset}
            className="p-3.5 rounded-2xl border border-neutral-200 dark:border-neutral-700 text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            title="Reset timer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Complete Active Task Shortcut */}
        {activeTask && (
          <div className="mt-8 pt-6 border-t border-neutral-100 dark:border-neutral-800/80 w-full max-w-md flex items-center justify-between">
            <span className="text-xs text-neutral-500 truncate mr-2">
              Working on: <span className="font-semibold text-neutral-800 dark:text-neutral-200">{activeTask.title}</span>
            </span>
            <button
              type="button"
              onClick={() => toggleTaskCompleted(activeTask.id)}
              className="flex items-center gap-1.5 px-3 py-1 text-xs font-medium text-emerald-600 hover:text-emerald-700 border border-emerald-200 dark:border-emerald-800 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors shrink-0"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Complete Task</span>
            </button>
          </div>
        )}
      </div>

      {/* Focus History & Daily Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xs">
          <span className="text-xs text-neutral-500">Today's Focus Time</span>
          <div className="text-2xl font-bold font-mono tabular-nums text-neutral-900 dark:text-neutral-100 mt-1">
            {totalFocusMinutesToday} <span className="text-sm font-normal text-neutral-400">minutes</span>
          </div>
          <span className="text-[11px] text-neutral-400 mt-2 block">
            Target: {data.profile.dailyFocusGoalMinutes} mins/day
          </span>
        </div>

        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xs">
          <span className="text-xs text-neutral-500">Completed Sessions Today</span>
          <div className="text-2xl font-bold font-mono tabular-nums text-neutral-900 dark:text-neutral-100 mt-1">
            {sessionsToday.length} <span className="text-sm font-normal text-neutral-400">blocks</span>
          </div>
          <span className="text-[11px] text-neutral-400 mt-2 block">
            Average: {sessionsToday.length > 0 ? Math.round(totalFocusMinutesToday / sessionsToday.length) : 0} min / block
          </span>
        </div>

        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xs">
          <span className="text-xs text-neutral-500">Focus Session History</span>
          <div className="mt-2 space-y-1.5 max-h-32 overflow-y-auto pr-1">
            {data.focusSessions.slice(0, 4).map((s) => (
              <div key={s.id} className="flex items-center justify-between text-xs py-1 border-b border-neutral-100 dark:border-neutral-800/60">
                <span className="text-neutral-700 dark:text-neutral-300 truncate max-w-[140px]">
                  {s.taskTitle || 'Deep Work'}
                </span>
                <span className="font-mono text-neutral-400">
                  {s.durationMinutes}m
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
