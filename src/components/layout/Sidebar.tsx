import React, { useState } from 'react';
import {
  LayoutDashboard,
  CheckSquare,
  FolderKanban,
  Calendar,
  Target,
  Flame,
  Timer,
  TrendingUp,
  BookOpen,
  Settings,
  ChevronLeft,
  ChevronRight,
  Briefcase,
  User,
  GraduationCap,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { useTheme } from '../../context/ThemeContext';
import defaultAvatar from '../../assets/images/user_avatar_profile_1793690966854.jpg';
import { AppMode, DomainContext } from '../../types';
import { getTodayDateString, isHabitScheduledOnDate } from '../../utils/dateUtils';

interface SidebarProps {
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export function Sidebar({ mobileOpen, setMobileOpen }: SidebarProps) {
  const {
    currentMode,
    setCurrentMode,
    domainFilter,
    setDomainFilter,
    data,
  } = useLifeOS();
  const { compactMode } = useTheme();
  const [collapsed, setCollapsed] = useState(false);

  const todayStr = getTodayDateString();

  // Badge calculations
  const pendingTasksCount = data.tasks.filter((t) => t.status !== 'completed').length;
  const habitsDueToday = data.habits.filter((habit) => isHabitScheduledOnDate(todayStr, habit.frequency) && habit.history[todayStr] !== true).length;
  const activeProjectsCount = data.projects.filter((p) => p.status === 'in_progress').length;

  const navItems: { mode: AppMode; label: string; icon: React.ElementType; badge?: number }[] = [
    { mode: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { mode: 'tasks', label: 'Tasks', icon: CheckSquare, badge: pendingTasksCount },
    { mode: 'projects', label: 'Projects', icon: FolderKanban, badge: activeProjectsCount },
    { mode: 'calendar', label: 'Calendar', icon: Calendar },
    { mode: 'goals', label: 'Goals & Plans', icon: Target },
    { mode: 'habits', label: 'Habits', icon: Flame, badge: habitsDueToday > 0 ? habitsDueToday : undefined },
    { mode: 'focus', label: 'Focus & Timer', icon: Timer },
    { mode: 'review', label: 'Weekly Review', icon: TrendingUp },
    { mode: 'notes', label: 'Notes', icon: BookOpen },
    { mode: 'settings', label: 'Settings', icon: Settings },
  ];

  const domainModes: { id: DomainContext; label: string; icon: React.ElementType }[] = [
    { id: 'all', label: 'All Modes', icon: Layers },
    { id: 'work', label: 'Work Mode', icon: Briefcase },
    { id: 'personal', label: 'Personal Mode', icon: User },
    { id: 'learning', label: 'Learning Mode', icon: GraduationCap },
  ];

  const handleNavClick = (mode: AppMode) => {
    setCurrentMode(mode);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-neutral-900/50 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen flex flex-col border-r border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 transition-all duration-200 ${
          collapsed ? 'w-18' : 'w-64'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-neutral-200/80 dark:border-neutral-800/80 shrink-0">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 flex items-center justify-center font-bold text-base shrink-0 shadow-xs">
              Æ
            </div>
            {!collapsed && (
              <div className="flex flex-col min-w-0">
                <span className="font-bold tracking-tight text-sm text-neutral-900 dark:text-neutral-100 truncate">
                  Aether Life OS
                </span>
                <span className="text-[11px] text-neutral-400 dark:text-neutral-500 truncate">
                  Clarity & Mastery
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Working Context Switcher (Work / Personal / Learning) */}
        {!collapsed && (
          <div className="px-3 pt-3 pb-2 border-b border-neutral-100 dark:border-neutral-800/60">
            <span className="px-2 text-[10px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
              Context Scope
            </span>
            <div className="mt-1.5 grid grid-cols-2 gap-1 p-1 bg-neutral-100 dark:bg-neutral-800/60 rounded-lg">
              {domainModes.map((dm) => {
                const Icon = dm.icon;
                const isActive = domainFilter === dm.id;
                return (
                  <button
                    key={dm.id}
                    type="button"
                    onClick={() => setDomainFilter(dm.id)}
                    className={`flex items-center gap-1.5 px-2 py-1.5 text-xs font-medium rounded-md transition-colors truncate ${
                      isActive
                        ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-xs'
                        : 'text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{dm.label.replace(' Mode', '')}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Navigation items */}
        <div className={`flex-1 overflow-y-auto px-3 py-3 space-y-1 ${compactMode ? 'space-y-0.5' : ''}`}>
          {!collapsed && (
            <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
              Modules
            </div>
          )}

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentMode === item.mode;
            return (
              <button
                key={item.mode}
                type="button"
                onClick={() => handleNavClick(item.mode)}
                title={collapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800/70'
                } ${collapsed ? 'justify-center px-0' : ''}`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-inherit' : 'text-neutral-400 dark:text-neutral-500'}`} />
                {!collapsed && (
                  <span className="flex-1 text-left truncate">{item.label}</span>
                )}
                {!collapsed && item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.2 text-[10px] font-mono tabular-nums rounded-sm ${
                      isActive
                        ? 'bg-neutral-800 text-neutral-200 dark:bg-neutral-200 dark:text-neutral-800'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Profile Card Footer */}
        <div className="p-3 border-t border-neutral-200/80 dark:border-neutral-800/80 shrink-0">
          <div
            onClick={() => handleNavClick('settings')}
            className={`flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800/70 cursor-pointer transition-colors ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <img
              src={data.profile.avatarUrl}
              alt={data.profile.name}
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full object-cover shrink-0 border border-neutral-200 dark:border-neutral-700"
              onError={(e) => {
                // styled fallback if needed
                (e.currentTarget as HTMLImageElement).src = defaultAvatar;
              }}
            />
            {!collapsed && (
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                  {data.profile.name}
                </span>
                <span className="text-[11px] text-neutral-400 dark:text-neutral-500 truncate">
                  {data.profile.role}
                </span>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
