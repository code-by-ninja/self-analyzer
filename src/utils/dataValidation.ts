import { initialData } from '../data/initialData';
import type { LifeOSData } from '../types';

type UnknownRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isDateString = (value: unknown): value is string => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  return parsed.getFullYear() === year && parsed.getMonth() === month - 1 && parsed.getDate() === day;
};

const COLLECTION_KEYS = [
  'tasks',
  'projects',
  'goals',
  'habits',
  'events',
  'notes',
  'focusSessions',
  'weeklyReviews',
] as const;

/**
 * Validates and upgrades both legacy LifeOSData backups and the current
 * versioned backup envelope. The function never mutates the supplied object.
 */
export function normalizeLifeOSData(input: unknown): LifeOSData | null {
  if (!isRecord(input)) return null;

  const source = isRecord(input.data) ? input.data : input;
  const looksLikeLifeOS = COLLECTION_KEYS.some((key) => key in source) || 'profile' in source;
  if (!looksLikeLifeOS) return null;

  const collections: Record<(typeof COLLECTION_KEYS)[number], UnknownRecord[]> = {
    tasks: [],
    projects: [],
    goals: [],
    habits: [],
    events: [],
    notes: [],
    focusSessions: [],
    weeklyReviews: [],
  };

  for (const key of COLLECTION_KEYS) {
    const value = source[key];
    if (value === undefined) continue; // Older backups may not contain newer collections.
    if (!Array.isArray(value)) return null;
    if (!value.every((item) => isRecord(item) && typeof item.id === 'string' && item.id.length > 0)) {
      return null;
    }
    const records = value as UnknownRecord[];
    if (key === 'tasks' && !records.every((item) => typeof item.title === 'string')) return null;
    if (key === 'projects' && !records.every((item) => typeof item.name === 'string')) return null;
    if (key === 'goals' && !records.every((item) => typeof item.title === 'string')) return null;
    if (key === 'habits' && !records.every((item) => typeof item.name === 'string')) return null;
    if (key === 'notes' && !records.every((item) => typeof item.title === 'string' && typeof item.content === 'string')) return null;
    if (key === 'events' && !records.every((item) =>
      typeof item.title === 'string' && isDateString(item.startDate) &&
      (item.endDate === undefined || isDateString(item.endDate)) &&
      (typeof item.endDate !== 'string' || item.endDate >= item.startDate)
    )) return null;
    if (key === 'focusSessions' && !records.every((item) =>
      typeof item.timestamp === 'string' && typeof item.durationMinutes === 'number' && Number.isFinite(item.durationMinutes) && item.durationMinutes >= 0
    )) return null;
    collections[key] = records;
  }

  if ('profile' in source && !isRecord(source.profile)) return null;
  const rawProfile = isRecord(source.profile) ? source.profile : {};
  const defaultProfile = initialData.profile;
  const profile = {
    name: typeof rawProfile.name === 'string' ? rawProfile.name : defaultProfile.name,
    role: typeof rawProfile.role === 'string' ? rawProfile.role : defaultProfile.role,
    avatarUrl: typeof rawProfile.avatarUrl === 'string' ? rawProfile.avatarUrl : defaultProfile.avatarUrl,
    dailyFocusGoalMinutes:
      typeof rawProfile.dailyFocusGoalMinutes === 'number' && Number.isFinite(rawProfile.dailyFocusGoalMinutes)
        ? Math.max(1, Math.round(rawProfile.dailyFocusGoalMinutes))
        : defaultProfile.dailyFocusGoalMinutes,
    dailyTaskGoalCount:
      typeof rawProfile.dailyTaskGoalCount === 'number' && Number.isFinite(rawProfile.dailyTaskGoalCount)
        ? Math.max(1, Math.round(rawProfile.dailyTaskGoalCount))
        : defaultProfile.dailyTaskGoalCount,
  };

  const tasks = collections.tasks.map((task) => ({
    ...task,
    subtasks: Array.isArray(task.subtasks)
      ? task.subtasks.filter((item) => isRecord(item) && typeof item.id === 'string' && typeof item.title === 'string')
          .map((item) => ({ ...item, completed: Boolean(item.completed) }))
      : [],
    tags: Array.isArray(task.tags) ? task.tags.filter((tag): tag is string => typeof tag === 'string') : [],
  }));
  const projects = collections.projects.map((project) => ({
    ...project,
    milestones: Array.isArray(project.milestones)
      ? project.milestones.filter((item) => isRecord(item) && typeof item.id === 'string' && typeof item.title === 'string')
          .map((item) => ({ ...item, completed: Boolean(item.completed) }))
      : [],
  }));
  const goals = collections.goals.map((goal) => ({
    ...goal,
    milestones: Array.isArray(goal.milestones)
      ? goal.milestones.filter((item) => isRecord(item) && typeof item.id === 'string' && typeof item.title === 'string')
          .map((item) => ({ ...item, completed: Boolean(item.completed) }))
      : [],
  }));
  const habits = collections.habits.map((habit) => ({
    ...habit,
    history: isRecord(habit.history)
      ? Object.fromEntries(Object.entries(habit.history).filter(([date, completed]) =>
          /^\d{4}-\d{2}-\d{2}$/.test(date) && typeof completed === 'boolean'
        ))
      : {},
  }));

  return {
    tasks,
    projects,
    goals,
    habits,
    events: collections.events.map((event) => ({
      ...event,
      endDate: typeof event.endDate === 'string' ? event.endDate : event.startDate,
      isAllDay: Boolean(event.isAllDay),
    })),
    notes: collections.notes,
    focusSessions: collections.focusSessions,
    weeklyReviews: collections.weeklyReviews.map((review) => {
      const metrics = isRecord(review.metricsSnapshot) ? review.metricsSnapshot : {};
      return {
        ...review,
        reflection: typeof review.reflection === 'string' ? review.reflection : '',
        wins: typeof review.wins === 'string' ? review.wins : '',
        challenges: typeof review.challenges === 'string' ? review.challenges : '',
        nextWeekPriorities: Array.isArray(review.nextWeekPriorities)
          ? review.nextWeekPriorities.filter((priority): priority is string => typeof priority === 'string')
          : [],
        metricsSnapshot: {
          tasksCompleted: typeof metrics.tasksCompleted === 'number' && Number.isFinite(metrics.tasksCompleted) ? metrics.tasksCompleted : 0,
          focusMinutes: typeof metrics.focusMinutes === 'number' && Number.isFinite(metrics.focusMinutes) ? metrics.focusMinutes : 0,
          habitScore: typeof metrics.habitScore === 'number' && Number.isFinite(metrics.habitScore) ? metrics.habitScore : 0,
        },
      };
    }),
    profile,
  } as unknown as LifeOSData;
}
