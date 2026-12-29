import React, { useState, useMemo } from 'react';
import { useLifeOS } from '../../context/LifeOSContext';
import { Project } from '../../types';
import { formatNiceDate } from '../../utils/dateUtils';
import { ProgressBar } from '../common/ProgressBar';
import { ProjectModal } from './ProjectModal';
import { ProjectDetailModal } from './ProjectDetailModal';
import { EmptyState } from '../common/EmptyState';
import { Plus, FolderKanban, Check, Calendar, ArrowRight } from 'lucide-react';

export function ProjectManager() {
  const { data, domainFilter, searchQuery } = useLifeOS();

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const filteredProjects = useMemo(() => {
    return data.projects.filter((p) => {
      if (domainFilter !== 'all' && p.context !== domainFilter) return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [data.projects, domainFilter, statusFilter, searchQuery]);

  const handleOpenDetail = (project: Project) => {
    setSelectedProject(project);
    setIsDetailOpen(true);
  };

  const handleCreate = () => {
    setEditingProject(null);
    setIsEditModalOpen(true);
  };

  const handleEdit = (project: Project) => {
    setEditingProject(project);
    setIsEditModalOpen(true);
  };

  const getProjectProgress = (projectId: string) => {
    const proj = data.projects.find((p) => p.id === projectId);
    if (!proj) return 0;
    const tasks = data.tasks.filter((t) => t.projectId === projectId);
    const milestones = proj.milestones || [];
    const total = tasks.length + milestones.length;
    if (total === 0) return 0;
    const doneTasks = tasks.filter((t) => t.status === 'completed').length;
    const doneMilestones = milestones.filter((m) => m.completed).length;
    return Math.round(((doneTasks + doneMilestones) / total) * 100);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Strategic Projects & Initiatives
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Multi-step outcomes linking goals to day-to-day execution.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreate}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white rounded-lg transition-colors shadow-xs cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-800/80 rounded-xl overflow-x-auto w-fit">
        {['all', 'in_progress', 'planning', 'completed', 'on_hold'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors capitalize whitespace-nowrap ${
              statusFilter === tab
                ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs'
                : 'text-neutral-500 hover:text-neutral-800 dark:text-neutral-400'
            }`}
          >
            {tab.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Grid of Projects */}
      {filteredProjects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects found"
          description="Create your first strategic project to organize tasks, set milestones, and track progress."
          actionLabel="Create Project"
          onAction={handleCreate}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => {
            const progress = getProjectProgress(project.id);
            const linkedTasks = data.tasks.filter((t) => t.projectId === project.id);
            const completedTasks = linkedTasks.filter((t) => t.status === 'completed').length;
            const milestones = project.milestones || [];
            const completedMilestones = milestones.filter((m) => m.completed).length;

            return (
              <div
                key={project.id}
                onClick={() => handleOpenDetail(project)}
                className="group flex flex-col justify-between rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 shadow-xs hover:border-neutral-300 dark:hover:border-neutral-700 hover:shadow-sm cursor-pointer transition-all"
              >
                <div>
                  {/* Top Bar on Card */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: project.color }}
                      />
                      <span className="text-[11px] font-medium tracking-wide uppercase text-neutral-400">
                        {project.context}
                      </span>
                    </div>

                    <span className="text-[11px] font-mono capitalize px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400">
                      {project.status.replace('_', ' ')}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {project.name}
                  </h3>

                  <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2 mb-4">
                    {project.description}
                  </p>

                  {/* Milestones Snapshot */}
                  {milestones.length > 0 && (
                    <div className="mb-4 space-y-1.5 bg-neutral-50 dark:bg-neutral-800/40 p-2.5 rounded-lg border border-neutral-100 dark:border-neutral-800/60">
                      <div className="text-[10px] uppercase font-semibold text-neutral-400">
                        Milestones ({completedMilestones}/{milestones.length})
                      </div>
                      {milestones.slice(0, 2).map((m) => (
                        <div key={m.id} className="flex items-center gap-2 text-xs truncate">
                          <span className={`w-3.5 h-3.5 rounded-xs flex items-center justify-center text-[9px] ${
                            m.completed ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900' : 'border border-neutral-300 dark:border-neutral-600'
                          }`}>
                            {m.completed && '✓'}
                          </span>
                          <span className={`truncate ${m.completed ? 'line-through text-neutral-400' : 'text-neutral-700 dark:text-neutral-300'}`}>
                            {m.title}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-mono text-neutral-500 mb-1.5">
                    <span>Progress</span>
                    <span className="font-semibold text-neutral-800 dark:text-neutral-200">{progress}%</span>
                  </div>
                  <ProgressBar value={progress} color={project.color} heightClass="h-1.5" />

                  <div className="mt-3.5 pt-3 border-t border-neutral-100 dark:border-neutral-800/80 flex items-center justify-between text-[11px] text-neutral-400">
                    <span className="flex items-center gap-1 font-mono">
                      <Calendar className="w-3 h-3" />
                      <span>{formatNiceDate(project.deadline)}</span>
                    </span>
                    <span className="flex items-center gap-1 font-mono font-medium text-neutral-600 dark:text-neutral-300">
                      <span>{completedTasks}/{linkedTasks.length} tasks</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      <ProjectDetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        project={selectedProject}
        onEdit={(proj) => handleEdit(proj)}
      />

      {/* Edit/Create Modal */}
      <ProjectModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        projectToEdit={editingProject}
      />
    </div>
  );
}
