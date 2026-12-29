import React from 'react';
import {
  Menu,
  Search,
  Plus,
  Sun,
  Moon,
  Maximize2,
  Minimize2,
  Sparkles,
  Eye,
  SlidersHorizontal,
} from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { useTheme } from '../../context/ThemeContext';

interface TopNavProps {
  onOpenMobileMenu: () => void;
}

export function TopNav({ onOpenMobileMenu }: TopNavProps) {
  const {
    currentMode,
    domainFilter,
    setDomainFilter,
    searchQuery,
    setSearchQuery,
    openQuickAdd,
  } = useLifeOS();

  const {
    theme,
    setTheme,
    isDark,
    zenMode,
    setZenMode,
    isFullscreen,
    toggleFullscreen,
    compactMode,
    setCompactMode,
  } = useTheme();

  const modeTitleMap: Record<string, string> = {
    dashboard: 'Dashboard Overview',
    tasks: 'Task Management',
    projects: 'Projects & Milestones',
    calendar: 'Schedule & Calendar',
    goals: 'Goals & Life Vision',
    habits: 'Habit Mastery',
    focus: 'Deep Focus & Pomodoro',
    review: 'Weekly Productivity Review',
    notes: 'Knowledge & Notes',
    settings: 'System Preferences',
  };

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-neutral-200 dark:border-neutral-800 bg-white/85 dark:bg-neutral-900/85 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Zone 1: Mobile toggle & Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          aria-label="Open mobile menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-xs truncate">
          <span className="font-semibold text-neutral-900 dark:text-neutral-100 truncate text-sm">
            {modeTitleMap[currentMode] || 'Overview'}
          </span>
          {domainFilter !== 'all' && (
            <>
              <span className="text-neutral-300 dark:text-neutral-600">/</span>
              <span className="text-neutral-500 capitalize">{domainFilter}</span>
            </>
          )}
        </div>
      </div>

      {/* Zone 2: Search input */}
      <div className="hidden md:flex items-center flex-1 max-w-md mx-2">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 dark:text-neutral-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks, projects, notes..."
            className="w-full pl-9 pr-4 py-1.5 text-xs bg-neutral-100 dark:bg-neutral-800 border border-transparent focus:border-neutral-300 dark:focus:border-neutral-700 rounded-lg text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 focus:outline-hidden transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Zone 3: Actions & Controls */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Quick Add Button */}
        <button
          type="button"
          onClick={() => openQuickAdd('task')}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white rounded-lg transition-colors shadow-xs whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Quick Add</span>
        </button>

        {/* Zen Mode toggle */}
        <button
          type="button"
          onClick={() => setZenMode(!zenMode)}
          className={`p-2 rounded-lg text-xs transition-colors ${
            zenMode
              ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-white font-medium'
              : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800'
          }`}
          title={zenMode ? 'Exit Zen Mode' : 'Enter Zen Mode'}
        >
          <Eye className="w-4 h-4" />
        </button>

        {/* Compact Mode toggle */}
        <button
          type="button"
          onClick={() => setCompactMode(!compactMode)}
          className={`hidden sm:flex p-2 rounded-lg text-xs transition-colors ${
            compactMode
              ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-white font-medium'
              : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800'
          }`}
          title={compactMode ? 'Normal View Density' : 'Compact View Density'}
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>

        {/* Fullscreen toggle */}
        <button
          type="button"
          onClick={toggleFullscreen}
          className="hidden sm:flex p-2 rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>

        {/* Theme toggle */}
        <button
          type="button"
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
          className="p-2 rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
}
