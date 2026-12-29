import React from 'react';
import { useLifeOS } from '../../context/LifeOSContext';
import { getTodayDateString, isDateOverdue } from '../../utils/dateUtils';
import { PriorityIndicator } from '../common/Badge';
import { Check, Plus, ArrowRight, CheckSquare } from 'lucide-react';

export function TodayTasksCard() {
  const { data, toggleTaskCompleted, setCurrentMode, openQuickAdd } = useLifeOS();
  const todayStr = getTodayDateString();

  // Tasks due today or overdue
  const relevantTasks = data.tasks
    .filter((t) => t.dueDate === todayStr || isDateOverdue(t.dueDate))
    .sort((a, b) => {
      // Completed last
      if (a.status === 'completed' && b.status !== 'completed') return 1;
      if (a.status !== 'completed' && b.status === 'completed') return -1;
      return 0;
    })
    .slice(0, 6);

  return (
    <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-xs flex flex-col h-full">
      <div className="flex items-center justify-between pb-4 border-b border-neutral-100 dark:border-neutral-800/80 mb-4">
        <div>
          <h3 className="text-sm font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            Today's Priority Queue
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Direct focus items for today.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openQuickAdd('task')}
          className="p-1 rounded-md text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          title="Add task"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 space-y-2.5">
        {relevantTasks.length === 0 ? (
          <div className="py-8 text-center text-xs text-neutral-400 dark:text-neutral-500">
            No scheduled tasks for today. Enjoy the clear mind!
          </div>
        ) : (
          relevantTasks.map((task) => {
            const isCompleted = task.status === 'completed';
            const isOverdue = isDateOverdue(task.dueDate) && !isCompleted;
            const completedSubtasks = task.subtasks.filter((st) => st.completed).length;

            return (
              <div
                key={task.id}
                className={`group flex items-start gap-3 p-2.5 rounded-xl border transition-all ${
                  isCompleted
                    ? 'border-neutral-100 dark:border-neutral-850 bg-neutral-50/50 dark:bg-neutral-900/40 opacity-60'
                    : 'border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-neutral-300 dark:hover:border-neutral-700'
                }`}
              >
                {/* Custom Checkbox */}
                <button
                  type="button"
                  onClick={() => toggleTaskCompleted(task.id)}
                  className={`mt-0.5 w-4.5 h-4.5 rounded-md flex items-center justify-center border transition-colors shrink-0 cursor-pointer ${
                    isCompleted
                      ? 'bg-neutral-900 dark:bg-white border-neutral-900 dark:border-white text-white dark:text-neutral-900'
                      : 'border-neutral-300 dark:border-neutral-700 hover:border-neutral-500 bg-white dark:bg-neutral-800'
                  }`}
                  aria-label={isCompleted ? 'Mark incomplete' : 'Mark completed'}
                >
                  {isCompleted && <Check className="w-3 h-3 stroke-[3]" />}
                </button>

                {/* Task Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-medium truncate ${
                        isCompleted
                          ? 'line-through text-neutral-400 dark:text-neutral-500'
                          : 'text-neutral-900 dark:text-neutral-100'
                      }`}
                    >
                      {task.title}
                    </span>
                    <PriorityIndicator priority={task.priority} />
                  </div>

                  {/* Metadata line */}
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-neutral-400 dark:text-neutral-500">
                    {isOverdue && (
                      <span className="text-rose-500 font-medium">Overdue</span>
                    )}
                    {task.dueTime && (
                      <span>{task.dueTime}</span>
                    )}
                    {task.subtasks.length > 0 && (
                      <span>
                        {completedSubtasks}/{task.subtasks.length} subtasks
                      </span>
                    )}
                    {task.projectId && (
                      <span className="truncate max-w-[120px]">
                        {data.projects.find((p) => p.id === task.projectId)?.name}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800/80">
        <button
          type="button"
          onClick={() => setCurrentMode('tasks')}
          className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors cursor-pointer"
        >
          <span>View all tasks</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
