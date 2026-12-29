import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { LifeOSProvider, useLifeOS } from './context/LifeOSContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopNav } from './components/layout/TopNav';
import { ZenHeader } from './components/layout/ZenHeader';
import { QuickAddModal } from './components/modals/QuickAddModal';

// Views
import { DashboardView } from './components/dashboard/DashboardView';
import { TaskManager } from './components/tasks/TaskManager';
import { ProjectManager } from './components/projects/ProjectManager';
import { CalendarView } from './components/calendar/CalendarView';
import { GoalsManager } from './components/goals/GoalsManager';
import { HabitTracker } from './components/habits/HabitTracker';
import { FocusTimer } from './components/focus/FocusTimer';
import { WeeklyReview } from './components/review/WeeklyReview';
import { NotesManager } from './components/notes/NotesManager';
import { SettingsView } from './components/settings/SettingsView';

function LifeOSApp() {
  const { currentMode } = useLifeOS();
  const { zenMode, reducedMotion } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderActiveModule = () => {
    switch (currentMode) {
      case 'dashboard':
        return <DashboardView />;
      case 'tasks':
        return <TaskManager />;
      case 'projects':
        return <ProjectManager />;
      case 'calendar':
        return <CalendarView />;
      case 'goals':
        return <GoalsManager />;
      case 'habits':
        return <HabitTracker />;
      case 'focus':
        return <FocusTimer />;
      case 'review':
        return <WeeklyReview />;
      case 'notes':
        return <NotesManager />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="aether-shell min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 flex flex-col antialiased selection:bg-neutral-200 dark:selection:bg-neutral-800">
      {zenMode ? (
        /* Zen Mode Layout: distraction-free, centered canvas */
        <div className="min-h-screen flex flex-col">
          <ZenHeader />
          <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-8 py-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentMode}
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: reducedMotion ? 0 : 0.2 }}
              >
                {renderActiveModule()}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      ) : (
        /* Standard Workspace Layout: Sidebar + TopNav + Viewport */
        <div className="flex min-h-screen">
          <Sidebar
            mobileOpen={mobileMenuOpen}
            setMobileOpen={setMobileMenuOpen}
          />

          <div className="flex-1 flex flex-col min-w-0">
            <TopNav onOpenMobileMenu={() => setMobileMenuOpen(true)} />

            <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentMode}
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: reducedMotion ? 0 : 0.2, ease: [0.16, 1, 0.3, 1] }}
                >
                  {renderActiveModule()}
                </motion.div>
              </AnimatePresence>
            </main>
          </div>
        </div>
      )}

      {/* Universal Quick Add Modal */}
      <QuickAddModal />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LifeOSProvider>
        <LifeOSApp />
      </LifeOSProvider>
    </ThemeProvider>
  );
}
