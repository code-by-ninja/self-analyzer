import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { initialData } from '../data/initialData';
import {
  AppMode,
  CalendarEvent,
  DomainContext,
  FocusSession,
  Goal,
  Habit,
  LifeOSData,
  Note,
  Project,
  Task,
  UserProfile,
  WeeklyReviewRecord,
} from '../types';
import { getTodayDateString } from '../utils/dateUtils';
import { addDays, addWeeks, addMonths, format, parseISO } from 'date-fns';
import { normalizeLifeOSData } from '../utils/dataValidation';
import {
  isDesktopApp,
  loadDesktopData,
  saveDesktopData,
} from '../utils/desktopStorage';

interface LifeOSContextType {
  data: LifeOSData;
  currentMode: AppMode;
  setCurrentMode: (mode: AppMode) => void;
  domainFilter: DomainContext;
  setDomainFilter: (filter: DomainContext) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isQuickAddOpen: boolean;
  setIsQuickAddOpen: (open: boolean) => void;
  quickAddType: 'task' | 'project' | 'goal' | 'habit' | 'event' | 'note';
  openQuickAdd: (type?: 'task' | 'project' | 'goal' | 'habit' | 'event' | 'note') => void;

  // Task operations
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => Task;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTaskCompleted: (id: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;

  // Project operations
  addProject: (proj: Omit<Project, 'id' | 'createdAt'>) => Project;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  toggleProjectMilestone: (projectId: string, milestoneId: string) => void;

  // Goal operations
  addGoal: (goal: Omit<Goal, 'id' | 'createdAt'>) => Goal;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  toggleGoalMilestone: (goalId: string, milestoneId: string) => void;

  // Habit operations
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'history'>) => Habit;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
  deleteHabit: (id: string) => void;
  toggleHabitDate: (habitId: string, dateStr: string) => void;

  // Calendar Event operations
  addEvent: (event: Omit<CalendarEvent, 'id'>) => CalendarEvent;
  updateEvent: (id: string, updates: Partial<CalendarEvent>) => void;
  deleteEvent: (id: string) => void;

  // Note operations
  addNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => Note;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  togglePinNote: (id: string) => void;
  toggleFavoriteNote: (id: string) => void;

  // Focus Session operations
  logFocusSession: (session: Omit<FocusSession, 'id'>) => void;

  // Weekly Review operations
  saveWeeklyReview: (review: Omit<WeeklyReviewRecord, 'id' | 'createdAt'>) => void;

  // Profile operations
  updateProfile: (profile: Partial<UserProfile>) => void;

  // Data persistence & transfer
  exportDataAsJSON: () => void;
  importDataFromJSON: (jsonString: string) => Promise<boolean>;
  clearAllData: () => void;
  storageStatus: 'saved' | 'error';
}

const STORAGE_KEY = 'aether_life_os_data_v1';

const LifeOSContext = createContext<LifeOSContextType | undefined>(undefined);

function createId(prefix: string): string {
  const unique = typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${unique}`;
}

function getNextRecurringDate(task: Task): string {
  const today = getTodayDateString();
  const baseDate = task.dueDate ? parseISO(task.dueDate) : parseISO(today);
  const todayDate = parseISO(today);
  const anchor = baseDate < todayDate ? todayDate : baseDate;
  if (task.recurring === 'daily') return format(addDays(anchor, 1), 'yyyy-MM-dd');
  if (task.recurring === 'weekly') return format(addWeeks(anchor, 1), 'yyyy-MM-dd');
  if (task.recurring === 'monthly') return format(addMonths(anchor, 1), 'yyyy-MM-dd');
  return task.dueDate || today;
}

function loadStoredData(): LifeOSData {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      let parsed: unknown;
      try {
        parsed = JSON.parse(stored);
      } catch {
        window.localStorage.setItem(`${STORAGE_KEY}_recovery`, stored);
        console.warn('Stored Aether data was not valid JSON. A recovery copy was kept in browser storage.');
        return initialData;
      }
      const normalized = normalizeLifeOSData(parsed);
      if (normalized) return normalized;
      window.localStorage.setItem(`${STORAGE_KEY}_recovery`, stored);
      console.warn('Stored Aether data did not match a supported format. A recovery copy was kept in browser storage.');
    }
  } catch (error) {
    console.warn('Could not read stored Aether data. The original stored value has been left untouched.', error);
  }
  return initialData;
}

export function LifeOSProvider({ children }: { children: React.ReactNode }) {
  const desktopMode = isDesktopApp();

  const [data, setData] = useState<LifeOSData>(() =>
    desktopMode ? initialData : loadStoredData()
  );

  const skipFirstPersistence = useRef(true);
  const [storageStatus, setStorageStatus] = useState<'saved' | 'error'>('saved');

  const [isHydrated, setIsHydrated] = useState(!desktopMode);
  const [desktopStorageReady, setDesktopStorageReady] = useState(!desktopMode);

  const [currentMode, setCurrentMode] = useState<AppMode>('dashboard');
  const [domainFilter, setDomainFilter] = useState<DomainContext>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isQuickAddOpen, setIsQuickAddOpen] = useState<boolean>(false);
  const [quickAddType, setQuickAddType] = useState<
    'task' | 'project' | 'goal' | 'habit' | 'event' | 'note'
  >('task');

  // Load desktop data before allowing any SQLite persistence.
  useEffect(() => {
    if (!desktopMode) return;

    let cancelled = false;

    const hydrateDesktopData = async () => {
      try {
        const stored = await loadDesktopData();

        if (cancelled) return;

        if (stored !== null) {
          const normalized = normalizeLifeOSData(stored);

          if (!normalized) {
            throw new Error(
              'The SQLite workspace data is invalid. Existing database data has been preserved.'
            );
          }

          setData(normalized);
        } else {
          // A new database: start with the app's initial state.
          // Existing browser data and JSON backups remain untouched.
          setData(initialData);
        }

        setDesktopStorageReady(true);
        setStorageStatus('saved');
      } catch (error) {
        console.error('Could not load desktop workspace data.', error);
        setStorageStatus('error');
        setDesktopStorageReady(false);
      } finally {
        if (!cancelled) {
          setIsHydrated(true);
        }
      }
    };

    void hydrateDesktopData();

    return () => {
      cancelled = true;
    };
  }, [desktopMode]);

  // Persist only after initial desktop loading has completed.
  useEffect(() => {
    if (!isHydrated) return;

    if (!desktopMode && skipFirstPersistence.current) {
      skipFirstPersistence.current = false;
      return;
    }

    if (desktopMode) {
      if (!desktopStorageReady) return;

      void saveDesktopData(data)
        .then(() => {
          setStorageStatus('saved');
        })
        .catch((error) => {
          console.error('Failed to save desktop workspace data.', error);
          setStorageStatus('error');
        });

      return;
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setStorageStatus('saved');
    } catch (error) {
      console.error('Failed to save Aether data.', error);
      setStorageStatus('error');
    }
  }, [data, desktopMode, desktopStorageReady, isHydrated]);

  const openQuickAdd = (type: 'task' | 'project' | 'goal' | 'habit' | 'event' | 'note' = 'task') => {
    setQuickAddType(type);
    setIsQuickAddOpen(true);
  };

  // Task operations
  const addTask = (taskInput: Omit<Task, 'id' | 'createdAt'>): Task => {
    const newTask: Task = {
      ...taskInput,
      id: createId('task'),
      createdAt: getTodayDateString(),
    };
    setData((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
    }));
    return newTask;
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    }));
  };

  const deleteTask = (id: string) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  };

  const toggleTaskCompleted = (id: string) => {
    const recurringTaskId = createId('task');
    setData((prev) => {
      const target = prev.tasks.find((task) => task.id === id);
      if (!target) return prev;
      const willBeCompleted = target.status !== 'completed';
      const completedAt = willBeCompleted ? new Date().toISOString() : undefined;
      const nextStatus: Task['status'] = willBeCompleted ? 'completed' : 'todo';
      const updatedTasks = prev.tasks.map((task) => task.id !== id ? task : {
        ...task,
        status: nextStatus,
        completedAt,
        subtasks: willBeCompleted ? task.subtasks.map((subtask) => ({ ...subtask, completed: true })) : task.subtasks,
      });

      if (willBeCompleted && target.recurring !== 'none') {
        const nextTask: Task = {
          ...target,
          id: recurringTaskId,
          status: 'todo',
          dueDate: getNextRecurringDate(target),
          createdAt: getTodayDateString(),
          completedAt: undefined,
          subtasks: target.subtasks.map((subtask) => ({ ...subtask, completed: false })),
          tags: [...target.tags],
        };
        return { ...prev, tasks: [nextTask, ...updatedTasks] };
      }
      return { ...prev, tasks: updatedTasks };
    });
  };

  const toggleSubtask = (taskId: string, subtaskId: string) => {
    const recurringTaskId = createId('task');
    setData((prev) => {
      let nextRecurringTask: Task | null = null;
      const tasks = prev.tasks.map((task) => {
        if (task.id !== taskId) return task;
        const subtasks = task.subtasks.map((subtask) =>
          subtask.id === subtaskId ? { ...subtask, completed: !subtask.completed } : subtask
        );
        const allCompleted = subtasks.length > 0 && subtasks.every((subtask) => subtask.completed);
        if (allCompleted && task.status !== 'completed' && task.recurring !== 'none') {
          nextRecurringTask = {
            ...task,
            id: recurringTaskId,
            status: 'todo',
            dueDate: getNextRecurringDate(task),
            createdAt: getTodayDateString(),
            completedAt: undefined,
            subtasks: task.subtasks.map((subtask) => ({ ...subtask, completed: false })),
            tags: [...task.tags],
          };
        }
        const nextStatus: Task['status'] = allCompleted
          ? 'completed'
          : task.status === 'completed' ? 'in_progress' : task.status;
        return {
          ...task,
          subtasks,
          status: nextStatus,
          completedAt: allCompleted ? new Date().toISOString() : undefined,
        };
      });
      return { ...prev, tasks: nextRecurringTask ? [nextRecurringTask, ...tasks] : tasks };
    });
  };

  // Project operations
  const addProject = (projInput: Omit<Project, 'id' | 'createdAt'>): Project => {
    const newProj: Project = {
      ...projInput,
      id: createId('project'),
      createdAt: getTodayDateString(),
    };
    setData((prev) => ({
      ...prev,
      projects: [newProj, ...prev.projects],
    }));
    return newProj;
  };

  const updateProject = (id: string, updates: Partial<Project>) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    }));
  };

  const deleteProject = (id: string) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
      // dissociate tasks from deleted project
      tasks: prev.tasks.map((t) => (t.projectId === id ? { ...t, projectId: undefined } : t)),
    }));
  };

  const toggleProjectMilestone = (projectId: string, milestoneId: string) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          milestones: p.milestones.map((m) =>
            m.id === milestoneId ? { ...m, completed: !m.completed } : m
          ),
        };
      }),
    }));
  };

  // Goal operations
  const addGoal = (goalInput: Omit<Goal, 'id' | 'createdAt'>): Goal => {
    const newGoal: Goal = {
      ...goalInput,
      id: createId('goal'),
      createdAt: getTodayDateString(),
    };
    setData((prev) => ({
      ...prev,
      goals: [newGoal, ...prev.goals],
    }));
    return newGoal;
  };

  const updateGoal = (id: string, updates: Partial<Goal>) => {
    setData((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === id ? { ...g, ...updates } : g)),
    }));
  };

  const deleteGoal = (id: string) => {
    setData((prev) => ({
      ...prev,
      goals: prev.goals.filter((g) => g.id !== id),
      tasks: prev.tasks.map((t) => (t.goalId === id ? { ...t, goalId: undefined } : t)),
      projects: prev.projects.map((p) => (p.goalId === id ? { ...p, goalId: undefined } : p)),
    }));
  };

  const toggleGoalMilestone = (goalId: string, milestoneId: string) => {
    setData((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => {
        if (g.id !== goalId) return g;
        const newMilestones = g.milestones.map((m) =>
          m.id === milestoneId ? { ...m, completed: !m.completed } : m
        );
        const compCount = newMilestones.filter((m) => m.completed).length;
        const newProgress =
          newMilestones.length > 0 ? Math.round((compCount / newMilestones.length) * 100) : g.progress;
        return {
          ...g,
          milestones: newMilestones,
          progress: newProgress,
          status: newProgress === 100 ? 'achieved' : g.status === 'achieved' ? 'in_progress' : g.status,
        };
      }),
    }));
  };

  // Habit operations
  const addHabit = (habitInput: Omit<Habit, 'id' | 'createdAt' | 'history'>): Habit => {
    const newHabit: Habit = {
      ...habitInput,
      id: createId('habit'),
      history: {},
      createdAt: getTodayDateString(),
    };
    setData((prev) => ({
      ...prev,
      habits: [...prev.habits, newHabit],
    }));
    return newHabit;
  };

  const updateHabit = (id: string, updates: Partial<Habit>) => {
    setData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => (h.id === id ? { ...h, ...updates } : h)),
    }));
  };

  const deleteHabit = (id: string) => {
    setData((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== id),
    }));
  };

  const toggleHabitDate = (habitId: string, dateStr: string) => {
    setData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const currentVal = !!h.history[dateStr];
        const newHistory = { ...h.history, [dateStr]: !currentVal };
        return {
          ...h,
          history: newHistory,
        };
      }),
    }));
  };

  // Calendar Event operations
  const addEvent = (eventInput: Omit<CalendarEvent, 'id'>): CalendarEvent => {
    const newEvent: CalendarEvent = {
      ...eventInput,
      id: createId('event'),
    };
    setData((prev) => ({
      ...prev,
      events: [...prev.events, newEvent],
    }));
    return newEvent;
  };

  const updateEvent = (id: string, updates: Partial<CalendarEvent>) => {
    setData((prev) => ({
      ...prev,
      events: prev.events.map((e) => (e.id === id ? { ...e, ...updates } : e)),
    }));
  };

  const deleteEvent = (id: string) => {
    setData((prev) => ({
      ...prev,
      events: prev.events.filter((e) => e.id !== id),
    }));
  };

  // Note operations
  const addNote = (noteInput: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>): Note => {
    const now = getTodayDateString();
    const newNote: Note = {
      ...noteInput,
      id: createId('note'),
      createdAt: now,
      updatedAt: now,
    };
    setData((prev) => ({
      ...prev,
      notes: [newNote, ...prev.notes],
    }));
    return newNote;
  };

  const updateNote = (id: string, updates: Partial<Note>) => {
    const now = getTodayDateString();
    setData((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === id ? { ...n, ...updates, updatedAt: now } : n)),
    }));
  };

  const deleteNote = (id: string) => {
    setData((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  };

  const togglePinNote = (id: string) => {
    setData((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === id ? { ...n, isPinned: !n.isPinned } : n)),
    }));
  };

  const toggleFavoriteNote = (id: string) => {
    setData((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === id ? { ...n, isFavorite: !n.isFavorite } : n)),
    }));
  };

  // Focus Session
  const logFocusSession = (sessionInput: Omit<FocusSession, 'id'>) => {
    const newSession: FocusSession = {
      ...sessionInput,
      id: createId('focus'),
    };
    setData((prev) => ({
      ...prev,
      focusSessions: [newSession, ...prev.focusSessions],
    }));
  };

  // Weekly Review
  const saveWeeklyReview = (reviewInput: Omit<WeeklyReviewRecord, 'id' | 'createdAt'>) => {
    const newReview: WeeklyReviewRecord = {
      ...reviewInput,
      id: createId('review'),
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      weeklyReviews: [newReview, ...prev.weeklyReviews],
    }));
  };

  // Profile
  const updateProfile = (profileUpdates: Partial<UserProfile>) => {
    setData((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...profileUpdates },
    }));
  };

  // Persistence & Data Transfer
  const exportDataAsJSON = () => {
    try {
      const backup = {
        app: 'Aether Life OS',
        schemaVersion: 2,
        exportedAt: new Date().toISOString(),
        data,
      };
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const downloadAnchor = document.createElement('a');
      downloadAnchor.href = url;
      downloadAnchor.download = `aether-life-os-backup-${getTodayDateString()}.json`;
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      console.error('Could not create the Aether backup.', error);
      setStorageStatus('error');
    }
  };

  
  const importDataFromJSON = async (jsonString: string): Promise<boolean> => {
    try {
      const parsed: unknown = JSON.parse(jsonString);
      const normalized = normalizeLifeOSData(parsed);

      if (!normalized) return false;

      // Save to SQLite before accepting the import.
      if (desktopMode) {
        if (!desktopStorageReady || !isHydrated) {
          throw new Error('Desktop storage is not ready.');
        }

        await saveDesktopData(normalized);
      }

      // Change application state only after successful validation and save.
      setData(normalized);
      setStorageStatus('saved');

      return true;
    } catch (error) {
      console.error(
        'Import failed. Existing workspace data was not intentionally changed.',
        error
      );
      setStorageStatus('error');
      return false;
    }
  };


  
  const clearAllData = () => {
    if (!desktopMode) {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
        window.localStorage.removeItem(`${STORAGE_KEY}_recovery`);
        setStorageStatus('saved');
      } catch (error) {
        console.error('Could not clear the stored workspace.', error);
        setStorageStatus('error');
      }
    }

    setData(initialData);
  };


  return (
    <LifeOSContext.Provider
      value={{
        data,
        currentMode,
        setCurrentMode,
        domainFilter,
        setDomainFilter,
        searchQuery,
        setSearchQuery,
        isQuickAddOpen,
        setIsQuickAddOpen,
        quickAddType,
        openQuickAdd,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskCompleted,
        toggleSubtask,
        addProject,
        updateProject,
        deleteProject,
        toggleProjectMilestone,
        addGoal,
        updateGoal,
        deleteGoal,
        toggleGoalMilestone,
        addHabit,
        updateHabit,
        deleteHabit,
        toggleHabitDate,
        addEvent,
        updateEvent,
        deleteEvent,
        addNote,
        updateNote,
        deleteNote,
        togglePinNote,
        toggleFavoriteNote,
        logFocusSession,
        saveWeeklyReview,
        updateProfile,
        exportDataAsJSON,
        importDataFromJSON,
        clearAllData,
        storageStatus,
      }}
    >
      {children}
    </LifeOSContext.Provider>
  );

  if (desktopMode && !isHydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-950 text-neutral-100">
        <div className="text-center">
          <div className="text-lg font-semibold">Personal trainer</div>
          <p className="mt-3 text-sm text-neutral-400">
            Loading your local workspace...
          </p>
        </div>
      </div>
    );
  }

  if (desktopMode && !desktopStorageReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-950 text-neutral-100 p-6">
        <div className="max-w-md text-center">
          <div className="text-lg font-semibold">
            Local database unavailable
          </div>
          <p className="mt-3 text-sm text-neutral-400">
            Your workspace could not be loaded. The application has blocked
            access to prevent accidental changes to your data.
          </p>
          <p className="mt-3 text-sm text-neutral-400">
            Your existing database has not been intentionally cleared.
            Please close and restart the application.
          </p>
        </div>
      </div>
    );
  }

}

export function useLifeOS() {
  const ctx = useContext(LifeOSContext);
  if (!ctx) {
    throw new Error('useLifeOS must be used within LifeOSProvider');
  }
  return ctx;
}
