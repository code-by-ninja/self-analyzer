export type AppMode = 
  | 'dashboard'
  | 'tasks'
  | 'projects'
  | 'calendar'
  | 'goals'
  | 'habits'
  | 'focus'
  | 'review'
  | 'notes'
  | 'settings';

export type DomainContext = 'all' | 'work' | 'personal' | 'learning';

export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'completed';
export type PriorityLevel = 'urgent' | 'high' | 'medium' | 'low';
export type RecurrenceType = 'none' | 'daily' | 'weekly' | 'monthly';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: PriorityLevel;
  dueDate?: string; // YYYY-MM-DD
  dueTime?: string; // HH:MM
  context: 'work' | 'personal' | 'learning';
  projectId?: string;
  goalId?: string;
  subtasks: Subtask[];
  recurring: RecurrenceType;
  tags: string[];
  estimatedMinutes?: number;
  completedAt?: string;
  createdAt: string;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  targetDate: string;
  completed: boolean;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: 'planning' | 'in_progress' | 'on_hold' | 'completed';
  priority: 'low' | 'medium' | 'high';
  startDate: string;
  deadline: string;
  context: 'work' | 'personal' | 'learning';
  color: string;
  goalId?: string;
  milestones: ProjectMilestone[];
  createdAt: string;
}

export type GoalTimeframe = 'vision' | 'yearly' | 'quarterly' | 'monthly';

export interface GoalMilestone {
  id: string;
  title: string;
  completed: boolean;
  targetDate?: string;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  timeframe: GoalTimeframe;
  targetYear: number;
  quarter?: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  category: 'career' | 'health' | 'wealth' | 'growth' | 'creative' | 'relationships';
  context: 'work' | 'personal' | 'learning';
  targetDate?: string;
  milestones: GoalMilestone[];
  progress: number; // 0 to 100
  status: 'not_started' | 'in_progress' | 'achieved' | 'deferred';
  createdAt: string;
}

export interface Habit {
  id: string;
  name: string;
  description?: string;
  category: 'health' | 'mindset' | 'productivity' | 'fitness' | 'learning';
  context: 'personal' | 'work' | 'learning';
  frequency: 'daily' | 'weekdays' | 'weekends' | '3_times_week';
  targetCount: number;
  unit: string;
  color: string;
  history: Record<string, boolean>; // dateString (YYYY-MM-DD) -> completed
  createdAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startDate: string; // YYYY-MM-DD
  startTime?: string; // HH:MM
  endDate: string; // YYYY-MM-DD
  endTime?: string; // HH:MM
  isAllDay: boolean;
  category: 'meeting' | 'deep_work' | 'personal' | 'wellness' | 'deadline';
  context: 'work' | 'personal' | 'learning';
  color: string;
  linkedTaskId?: string;
  linkedProjectId?: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  category: 'meeting' | 'idea' | 'journal' | 'resource' | 'architecture';
  context: 'work' | 'personal' | 'learning';
  isPinned: boolean;
  isFavorite: boolean;
  projectId?: string;
  taskId?: string;
  updatedAt: string;
  createdAt: string;
}

export interface FocusSession {
  id: string;
  taskId?: string;
  taskTitle?: string;
  durationMinutes: number;
  mode: 'pomodoro_work' | 'pomodoro_break' | 'custom_deep_work';
  completed: boolean;
  timestamp: string;
}

export interface WeeklyReviewRecord {
  id: string;
  weekStartDate: string;
  reflection: string;
  wins: string;
  challenges: string;
  nextWeekPriorities: string[];
  metricsSnapshot: {
    tasksCompleted: number;
    focusMinutes: number;
    habitScore: number;
  };
  createdAt: string;
}

export interface UserProfile {
  name: string;
  role: string;
  avatarUrl: string;
  dailyFocusGoalMinutes: number;
  dailyTaskGoalCount: number;
}

export interface LifeOSData {
  tasks: Task[];
  projects: Project[];
  goals: Goal[];
  habits: Habit[];
  events: CalendarEvent[];
  notes: Note[];
  focusSessions: FocusSession[];
  weeklyReviews: WeeklyReviewRecord[];
  profile: UserProfile;
}
