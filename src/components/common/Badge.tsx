import React from 'react';
import { PriorityLevel, TaskStatus } from '../../types';

export function PriorityIndicator({ priority }: { priority: PriorityLevel }) {
  const configs: Record<PriorityLevel, { label: string; textClass: string; dotClass: string }> = {
    urgent: { label: 'Urgent', textClass: 'text-rose-600 dark:text-rose-400 font-medium', dotClass: 'bg-rose-500' },
    high: { label: 'High', textClass: 'text-amber-600 dark:text-amber-400 font-medium', dotClass: 'bg-amber-500' },
    medium: { label: 'Medium', textClass: 'text-neutral-600 dark:text-neutral-400', dotClass: 'bg-neutral-400' },
    low: { label: 'Low', textClass: 'text-neutral-500 dark:text-neutral-500', dotClass: 'bg-neutral-300 dark:bg-neutral-600' },
  };

  const config = configs[priority] || configs.medium;

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs ${config.textClass}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dotClass}`} />
      <span>{config.label}</span>
    </span>
  );
}

export function StatusIndicator({ status }: { status: TaskStatus }) {
  const configs: Record<TaskStatus, { label: string; textClass: string }> = {
    todo: { label: 'To Do', textClass: 'text-neutral-600 dark:text-neutral-400' },
    in_progress: { label: 'In Progress', textClass: 'text-blue-600 dark:text-blue-400 font-medium' },
    review: { label: 'Review', textClass: 'text-amber-600 dark:text-amber-400 font-medium' },
    completed: { label: 'Completed', textClass: 'text-emerald-600 dark:text-emerald-400 font-medium' },
  };

  const config = configs[status] || configs.todo;

  return (
    <span className={`text-xs ${config.textClass}`}>
      {config.label}
    </span>
  );
}

export function ContextTag({ context }: { context: 'work' | 'personal' | 'learning' }) {
  const labels = {
    work: 'Work',
    personal: 'Personal',
    learning: 'Learning',
  };

  return (
    <span className="text-[11px] font-medium tracking-wide uppercase text-neutral-500 dark:text-neutral-400">
      {labels[context]}
    </span>
  );
}
