import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useLifeOS } from '../../context/LifeOSContext';
import { useTheme } from '../../context/ThemeContext';
import { getPastDates, formatShortDate, formatDayOfWeek } from '../../utils/dateUtils';

export function WeeklyProductivityChart() {
  const { data } = useLifeOS();
  const { isDark } = useTheme();

  // Generate chart data for the past 7 days
  const past7Days = getPastDates(7);

  const chartData = past7Days.map((dateStr) => {
    // Count tasks completed on this date
    const tasksDone = data.tasks.filter((t) => {
      if (t.status === 'completed' && t.completedAt) {
        return t.completedAt.startsWith(dateStr);
      }
      return false;
    }).length;

    // Count focus minutes on this date
    const focusMins = data.focusSessions
      .filter((s) => s.timestamp.startsWith(dateStr) && s.completed && s.mode !== 'pomodoro_break')
      .reduce((sum, s) => sum + s.durationMinutes, 0);

    return {
      date: dateStr,
      day: formatDayOfWeek(dateStr),
      shortDate: formatShortDate(dateStr),
      tasks: tasksDone,
      focus: focusMins,
    };
  });

  const totalWeeklyFocus = chartData.reduce((acc, d) => acc + d.focus, 0);
  const totalWeeklyTasks = chartData.reduce((acc, d) => acc + d.tasks, 0);

  return (
    <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <div>
          <h3 className="text-sm font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            Weekly Output & Focus Rhythm
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Daily completed tasks and deep focus minutes across the past 7 days.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-blue-500" />
            <span className="text-neutral-500">Tasks:</span>
            <span className="font-semibold text-neutral-800 dark:text-neutral-200">{totalWeeklyTasks}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-purple-500" />
            <span className="text-neutral-500">Focus:</span>
            <span className="font-semibold text-neutral-800 dark:text-neutral-200">{totalWeeklyFocus}m</span>
          </div>
        </div>
      </div>

      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke={isDark ? '#262626' : '#F3F4F6'}
            />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: isDark ? '#A3A3A3' : '#737373' }}
            />
            <YAxis
              yAxisId="left"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: isDark ? '#A3A3A3' : '#737373' }}
              allowDecimals={false}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tickLine={false}
              axisLine={false}
              hide
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const item = payload[0].payload;
                  return (
                    <div className="bg-neutral-900 dark:bg-neutral-800 text-white p-2.5 rounded-lg text-xs shadow-lg border border-neutral-700">
                      <div className="font-semibold mb-1">{item.shortDate} ({item.day})</div>
                      <div className="flex items-center justify-between gap-4 text-blue-300">
                        <span>Tasks Completed:</span>
                        <span className="font-mono font-bold">{item.tasks}</span>
                      </div>
                      <div className="flex items-center justify-between gap-4 text-purple-300">
                        <span>Focus Time:</span>
                        <span className="font-mono font-bold">{item.focus} mins</span>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar
              yAxisId="left"
              dataKey="tasks"
              name="Tasks Completed"
              fill="#3B82F6"
              radius={[4, 4, 0, 0]}
              maxBarSize={28}
            />
            <Bar
              yAxisId="right"
              dataKey="focus"
              name="Focus Minutes"
              fill="#8B5CF6"
              radius={[4, 4, 0, 0]}
              maxBarSize={28}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
