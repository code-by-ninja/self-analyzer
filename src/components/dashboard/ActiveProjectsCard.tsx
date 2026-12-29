import React from 'react';
import { useLifeOS } from '../../context/LifeOSContext';
import { ProgressBar } from '../common/ProgressBar';
import { formatNiceDate } from '../../utils/dateUtils';
import { ArrowRight, Plus } from 'lucide-react';

export function ActiveProjectsCard() {
  const { data, setCurrentMode, openQuickAdd } = useLifeOS();

  // Active projects
  const activeProjects = data.projects.filter((p) => p.status === 'in_progress').slice(0, 3);

  // Helper to calculate project progress from tasks and milestones
  const getProjectProgress = (projectId: string) => {
    const project = data.projects.find((p) => p.id === projectId);
    if (!project) return 0;

    const linkedTasks = data.tasks.filter((t) => t.projectId === projectId);
    const milestones = project.milestones || [];

    const totalItems = linkedTasks.length + milestones.length;
    if (totalItems === 0) return 0;

    const completedTasks = linkedTasks.filter((t) => t.status === 'completed').length;
    const completedMilestones = milestones.filter((m) => m.completed).length;

    return Math.round(((completedTasks + completedMilestones) / totalItems) * 100);
  };

  return (
    <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-xs flex flex-col h-full">
      <div className="flex items-center justify-between pb-4 border-b border-neutral-100 dark:border-neutral-800/80 mb-4">
        <div>
          <h3 className="text-sm font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            Active Project Initiatives
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Strategic deliverables and calculated progress.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openQuickAdd('project')}
          className="p-1 rounded-md text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          title="New project"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 space-y-4">
        {activeProjects.length === 0 ? (
          <div className="py-8 text-center text-xs text-neutral-400 dark:text-neutral-500">
            No projects in progress.
          </div>
        ) : (
          activeProjects.map((project) => {
            const progress = getProjectProgress(project.id);
            const linkedTasks = data.tasks.filter((t) => t.projectId === project.id);
            const completedTasks = linkedTasks.filter((t) => t.status === 'completed').length;

            return (
              <div
                key={project.id}
                onClick={() => setCurrentMode('projects')}
                className="p-3 rounded-xl border border-neutral-100 dark:border-neutral-800/80 bg-neutral-50/30 dark:bg-neutral-900/40 hover:bg-neutral-50 dark:hover:bg-neutral-800/40 cursor-pointer transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2 truncate">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: project.color }}
                    />
                    <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                      {project.name}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono tabular-nums text-neutral-500">
                    {progress}%
                  </span>
                </div>

                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 line-clamp-1 mb-2.5">
                  {project.description}
                </p>

                <ProgressBar value={progress} color={project.color} heightClass="h-1" />

                <div className="mt-2.5 flex items-center justify-between text-[11px] text-neutral-400 dark:text-neutral-500">
                  <span>{completedTasks}/{linkedTasks.length} tasks completed</span>
                  <span>Due {formatNiceDate(project.deadline)}</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800/80">
        <button
          type="button"
          onClick={() => setCurrentMode('projects')}
          className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors cursor-pointer"
        >
          <span>Manage all projects</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
