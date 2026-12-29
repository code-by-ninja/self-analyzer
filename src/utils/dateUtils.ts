import {
  format,
  parseISO,
  isToday,
  isYesterday,
  isTomorrow,
  isPast,
  isFuture,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  subDays,
  addDays,
  isSameDay,
  isSameMonth
} from 'date-fns';

export function getTodayDateString(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function formatNiceDate(dateStr?: string): string {
  if (!dateStr) return '';
  try {
    const d = parseISO(dateStr);
    if (isToday(d)) return 'Today';
    if (isTomorrow(d)) return 'Tomorrow';
    if (isYesterday(d)) return 'Yesterday';
    return format(d, 'MMM d, yyyy');
  } catch {
    return dateStr;
  }
}

export function formatShortDate(dateStr?: string): string {
  if (!dateStr) return '';
  try {
    const d = parseISO(dateStr);
    return format(d, 'MMM d');
  } catch {
    return dateStr;
  }
}

export function formatDayOfWeek(dateStr?: string): string {
  if (!dateStr) return '';
  try {
    const d = parseISO(dateStr);
    return format(d, 'EEE');
  } catch {
    return '';
  }
}

export function isDateOverdue(dateStr?: string): boolean {
  if (!dateStr) return false;
  try {
    const d = parseISO(dateStr);
    return isPast(d) && !isToday(d);
  } catch {
    return false;
  }
}

export function getPastDates(daysCount: number): string[] {
  const result: string[] = [];
  const today = new Date();
  for (let i = daysCount - 1; i >= 0; i--) {
    result.push(format(subDays(today, i), 'yyyy-MM-dd'));
  }
  return result;
}


export function isHabitScheduledOnDate(
  dateStr: string,
  frequency: 'daily' | 'weekdays' | 'weekends' | '3_times_week'
): boolean {
  const date = parseISO(dateStr);
  if (Number.isNaN(date.getTime())) return false;
  const weekday = date.getDay();
  if (frequency === 'weekdays') return weekday >= 1 && weekday <= 5;
  if (frequency === 'weekends') return weekday === 0 || weekday === 6;
  return true;
}

export function calculateHabitStreaks(
  history: Record<string, boolean>,
  frequency: 'daily' | 'weekdays' | 'weekends' | '3_times_week' = 'daily'
): {
  currentStreak: number;
  longestStreak: number;
  totalCompleted: number;
  completionRateLast30Days: number;
} {
  const dates = Object.keys(history).filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date)).sort();
  const completedDates = dates.filter((date) => history[date] === true);
  const totalCompleted = completedDates.length;
  if (dates.length === 0) {
    return { currentStreak: 0, longestStreak: 0, totalCompleted: 0, completionRateLast30Days: 0 };
  }

  const isScheduledDay = (date: Date) => isHabitScheduledOnDate(format(date, 'yyyy-MM-dd'), frequency);

  // Count consecutive scheduled days, skipping days the habit is not expected.
  let currentStreak = 0;
  let cursor = parseISO(getTodayDateString());
  const todayKey = format(cursor, 'yyyy-MM-dd');
  if (!isScheduledDay(cursor) || history[todayKey] !== true) cursor = subDays(cursor, 1);
  for (let guard = 0; guard < 3660; guard++) {
    if (!isScheduledDay(cursor)) {
      cursor = subDays(cursor, 1);
      continue;
    }
    if (history[format(cursor, 'yyyy-MM-dd')] !== true) break;
    currentStreak++;
    cursor = subDays(cursor, 1);
  }

  let longestStreak = 0;
  let runningStreak = 0;
  let previousDate: Date | null = null;
  const scheduledCompletedDates = completedDates
    .map((date) => parseISO(date))
    .filter(isScheduledDay)
    .sort((a, b) => a.getTime() - b.getTime());

  for (const date of scheduledCompletedDates) {
    if (!previousDate) {
      runningStreak = 1;
    } else {
      let missedScheduledDay = false;
      let between = addDays(previousDate, 1);
      while (between < date) {
        if (isScheduledDay(between)) {
          missedScheduledDay = true;
          break;
        }
        between = addDays(between, 1);
      }
      runningStreak = missedScheduledDay ? 1 : runningStreak + 1;
    }
    longestStreak = Math.max(longestStreak, runningStreak);
    previousDate = date;
  }

  const last30 = getPastDates(30);
  const expectedLast30 = frequency === '3_times_week'
    ? Math.ceil((30 * 3) / 7)
    : last30.filter((date) => isScheduledDay(parseISO(date))).length;
  const completedLast30 = last30.filter((date) => history[date] === true).length;
  const completionRateLast30Days = expectedLast30 > 0
    ? Math.min(100, Math.round((completedLast30 / expectedLast30) * 100))
    : 0;

  return { currentStreak, longestStreak, totalCompleted, completionRateLast30Days };
}

export function getGreeting(): { greeting: string; period: string } {
  const hour = new Date().getHours();
  if (hour < 12) {
    return { greeting: 'Good morning', period: 'morning' };
  }
  if (hour < 17) {
    return { greeting: 'Good afternoon', period: 'afternoon' };
  }
  return { greeting: 'Good evening', period: 'evening' };
}

export {
  format,
  parseISO,
  isToday,
  isYesterday,
  isTomorrow,
  isPast,
  isFuture,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  subDays,
  addDays,
  isSameDay,
  isSameMonth
};
