import React, { useState, useMemo } from 'react';
import { useLifeOS } from '../../context/LifeOSContext';
import { useTheme } from '../../context/ThemeContext';
import { PriorityLevel, Task, TaskStatus } from '../../types';
import { formatNiceDate, isDateOverdue } from '../../utils/dateUtils';
import { PriorityIndicator, StatusIndicator } from '../common/Badge';
import { TaskModal } from './TaskModal';
import { EmptyState } from '../common/EmptyState';
import {
  Plus,
  LayoutList,
  Kanban,
  Check,
  Edit2,
  Trash2,
  Calendar,
  CheckSquare,
  Clock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export function TaskManager() {
  const {
    data,
    toggleTaskCompleted,
    toggleSubtask,
    deleteTask,
    updateTask,
    domainFilter,
    searchQuery,
  } = useLifeOS();

  const { compactMode } = useTheme();

  const [viewMode, setViewMode] = useState<'list' | 'board'>('list');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'dueDate' | 'priority' | 'title' | 'createdAt'>('dueDate');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [expandedTasks, setExpandedTasks] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedTasks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Filter and sort tasks
  const filteredTasks = useMemo(() => {
    return data.tasks.filter((task) => {
      // Domain context filter
      if (domainFilter !== 'all' && task.context !== domainFilter) {
        return false;
      }
      // Status filter
      if (statusFilter !== 'all' && task.status !== statusFilter) {
        return false;
      }
      // Priority filter
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = task.title.toLowerCase().includes(query);
        const matchesDesc = task.description?.toLowerCase().includes(query);
        const matchesTags = task.tags.some((t) => t.toLowerCase().includes(query));
        if (!matchesTitle && !matchesDesc && !matchesTags) return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'dueDate') {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      }
      if (sortBy === 'priority') {
        const pOrder: Record<PriorityLevel, number> = { urgent: 0, high: 1, medium: 2, low: 3 };
        return pOrder[a.priority] - pOrder[b.priority];
      }
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [data.tasks, domainFilter, statusFilter, priorityFilter, searchQuery, sortBy]);

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleCreate = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const columns: { status: TaskStatus; label: string }[] = [
    { status: 'todo', label: 'To Do' },
    { status: 'in_progress', label: 'In Progress' },
    { status: 'review', label: 'In Review' },
    { status: 'completed', label: 'Completed' },
  ];

  return (
    <div className="space-y-6">
      {/* Header Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Tasks & Action Queue
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            {filteredTasks.length} {filteredTasks.length === 1 ? 'task' : 'tasks'} found in current view.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View switcher */}
          <div className="flex items-center p-1 bg-neutral-100 dark:bg-neutral-800 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md text-xs transition-colors ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-800 dark:text-neutral-400'
              }`}
              title="List View"
            >
              <LayoutList className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('board')}
              className={`p-1.5 rounded-md text-xs transition-colors ${
                viewMode === 'board'
                  ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-800 dark:text-neutral-400'
              }`}
              title="Board View"
            >
              <Kanban className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleCreate}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white rounded-lg transition-colors shadow-xs cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* Filter and Sort Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
        <div className="flex flex-wrap items-center gap-2">
          {/* Status selector */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
          >
            <option value="all">All Statuses</option>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="review">In Review</option>
            <option value="completed">Completed</option>
          </select>

          {/* Priority selector */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-neutral-400">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
          >
            <option value="dueDate">Due Date</option>
            <option value="priority">Priority</option>
            <option value="title">Title</option>
            <option value="createdAt">Date Created</option>
          </select>
        </div>
      </div>

      {/* Main Task Presentation */}
      {filteredTasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks match your filters"
          description="Try broadening your search query or reset the filters to see all actions."
          actionLabel="Create New Task"
          onAction={handleCreate}
        />
      ) : viewMode === 'list' ? (
        /* List View */
        <div className={`space-y-2.5 ${compactMode ? 'space-y-1.5' : ''}`}>
          {filteredTasks.map((task) => {
            const isCompleted = task.status === 'completed';
            const isOverdue = isDateOverdue(task.dueDate) && !isCompleted;
            const isExpanded = !!expandedTasks[task.id];
            const project = data.projects.find((p) => p.id === task.projectId);

            return (
              <div
                key={task.id}
                className={`rounded-xl border transition-all ${
                  isCompleted
                    ? 'border-neutral-100 dark:border-neutral-800/80 bg-neutral-50/40 dark:bg-neutral-900/40 opacity-70'
                    : 'border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-neutral-300 dark:hover:border-neutral-700'
                } ${compactMode ? 'p-2.5' : 'p-3.5'}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleTaskCompleted(task.id)}
                      className={`mt-0.5 w-4.5 h-4.5 rounded-md flex items-center justify-center border transition-colors shrink-0 cursor-pointer ${
                        isCompleted
                          ? 'bg-neutral-900 dark:bg-white border-neutral-900 dark:border-white text-white dark:text-neutral-900'
                          : 'border-neutral-300 dark:border-neutral-700 hover:border-neutral-500 bg-white dark:bg-neutral-800'
                      }`}
                    >
                      {isCompleted && <Check className="w-3 h-3 stroke-[3]" />}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span
                          className={`text-xs font-semibold truncate ${
                            isCompleted
                              ? 'line-through text-neutral-400 dark:text-neutral-500'
                              : 'text-neutral-900 dark:text-neutral-100'
                          }`}
                        >
                          {task.title}
                        </span>

                        <PriorityIndicator priority={task.priority} />
                        <StatusIndicator status={task.status} />
                      </div>

                      {task.description && (
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-1 mb-2">
                          {task.description}
                        </p>
                      )}

                      {/* Meta breadcrumbs */}
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-neutral-400 dark:text-neutral-500">
                        {task.dueDate && (
                          <span className={`flex items-center gap-1 ${isOverdue ? 'text-rose-500 font-medium' : ''}`}>
                            <Calendar className="w-3 h-3" />
                            <span>{formatNiceDate(task.dueDate)}</span>
                            {task.dueTime && <span>at {task.dueTime}</span>}
                          </span>
                        )}

                        {project && (
                          <span className="flex items-center gap-1 text-neutral-600 dark:text-neutral-400">
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ backgroundColor: project.color }}
                            />
                            <span>{project.name}</span>
                          </span>
                        )}

                        {task.subtasks.length > 0 && (
                          <button
                            type="button"
                            onClick={() => toggleExpand(task.id)}
                            className="flex items-center gap-1 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100"
                          >
                            <span>
                              {task.subtasks.filter((s) => s.completed).length}/{task.subtasks.length} subtasks
                            </span>
                            {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          </button>
                        )}

                        {task.tags.map((tag) => (
                          <span key={tag} className="text-neutral-400">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0 opacity-80 group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() => handleEdit(task)}
                      className="p-1.5 rounded-md text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                      title="Edit task"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      className="p-1.5 rounded-md text-neutral-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                      title="Delete task"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Subtask accordion drawer */}
                {isExpanded && task.subtasks.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-neutral-100 dark:border-neutral-800/80 pl-7 space-y-1.5">
                    {task.subtasks.map((st) => (
                      <div key={st.id} className="flex items-center gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => toggleSubtask(task.id, st.id)}
                          className={`w-3.5 h-3.5 rounded-xs border flex items-center justify-center cursor-pointer ${
                            st.completed
                              ? 'bg-neutral-800 text-white dark:bg-white dark:text-neutral-900 border-neutral-800 dark:border-white'
                              : 'border-neutral-300 dark:border-neutral-600'
                          }`}
                        >
                          {st.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                        </button>
                        <span
                          className={`${
                            st.completed
                              ? 'line-through text-neutral-400 dark:text-neutral-500'
                              : 'text-neutral-700 dark:text-neutral-300'
                          }`}
                        >
                          {st.title}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* Board View (Kanban) */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
          {columns.map((col) => {
            const columnTasks = filteredTasks.filter((t) => t.status === col.status);
            return (
              <div
                key={col.status}
                className="flex flex-col rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/40 p-3 min-h-[400px]"
              >
                {/* Column header */}
                <div className="flex items-center justify-between pb-3 px-1 border-b border-neutral-200/60 dark:border-neutral-800 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                      {col.label}
                    </span>
                    <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                      {columnTasks.length}
                    </span>
                  </div>
                </div>

                {/* Task Cards in Column */}
                <div className="space-y-2.5 flex-1">
                  {columnTasks.map((task) => {
                    const isCompleted = task.status === 'completed';
                    const isOverdue = isDateOverdue(task.dueDate) && !isCompleted;
                    return (
                      <div
                        key={task.id}
                        className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-3 shadow-xs hover:border-neutral-300 dark:hover:border-neutral-700 transition-all"
                      >
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <PriorityIndicator priority={task.priority} />
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleEdit(task)}
                              className="p-1 rounded-md text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                            >
                              <Edit2 className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteTask(task.id)}
                              className="p-1 rounded-md text-neutral-400 hover:text-rose-500"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        <h4
                          onClick={() => handleEdit(task)}
                          className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 cursor-pointer hover:underline mb-1"
                        >
                          {task.title}
                        </h4>

                        {task.description && (
                          <p className="text-[11px] text-neutral-500 dark:text-neutral-400 line-clamp-2 mb-2">
                            {task.description}
                          </p>
                        )}

                        <div className="flex items-center justify-between text-[11px] text-neutral-400 dark:text-neutral-500 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                          {task.dueDate ? (
                            <span className={isOverdue ? 'text-rose-500 font-medium' : ''}>
                              {formatNiceDate(task.dueDate)}
                            </span>
                          ) : (
                            <span>No date</span>
                          )}

                          {/* Quick move status dropdown */}
                          <select
                            value={task.status}
                            onChange={(e) => updateTask(task.id, { status: e.target.value as TaskStatus })}
                            className="text-[10px] bg-transparent text-neutral-500 dark:text-neutral-400 border-none cursor-pointer focus:outline-hidden"
                          >
                            <option value="todo">To Do</option>
                            <option value="in_progress">In Progress</option>
                            <option value="review">Review</option>
                            <option value="completed">Done</option>
                          </select>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Task Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        taskToEdit={editingTask}
      />
    </div>
  );
}
