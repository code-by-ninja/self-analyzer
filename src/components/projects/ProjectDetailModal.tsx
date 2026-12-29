import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Project } from '../../types';
import { useLifeOS } from '../../context/LifeOSContext';
import { ProgressBar } from '../common/ProgressBar';
import { formatNiceDate } from '../../utils/dateUtils';
import { PriorityIndicator } from '../common/Badge';
import { Check, Plus, Trash2, Calendar, CheckSquare, FileText } from 'lucide-react';

interface ProjectDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project | null;
  onEdit: (project: Project) => void;
}

export function ProjectDetailModal({ isOpen, onClose, project, onEdit }: ProjectDetailModalProps) {
  const {
    data,
    toggleProjectMilestone,
    toggleTaskCompleted,
    addTask,
    deleteProject,
    setCurrentMode,
  } = useLifeOS();

  const [newTaskTitle, setNewTaskTitle] = useState('');

  if (!project) return null;

  const linkedTasks = data.tasks.filter((t) => t.projectId === project.id);
  const completedTasks = linkedTasks.filter((t) => t.status === 'completed');
  const milestones = project.milestones || [];
  const completedMilestones = milestones.filter((m) => m.completed);
  const linkedNotes = data.notes.filter((n) => n.projectId === project.id);

  const totalUnits = linkedTasks.length + milestones.length;
  const progress = totalUnits > 0
    ? Math.round(((completedTasks.length + completedMilestones.length) / totalUnits) * 100)
    : 0;

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addTask({
      title: newTaskTitle.trim(),
      status: 'todo',
      priority: 'medium',
      context: project.context,
      projectId: project.id,
      subtasks: [],
      recurring: 'none',
      tags: [],
    });
    setNewTaskTitle('');
  };

  const handleDelete = () => {
    if (window.confirm(`Delete project "${project.name}"? Linked tasks will be kept as unlinked.`)) {
      deleteProject(project.id);
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={project.name}
      description={`Project Scope · ${project.context.toUpperCase()}`}
      maxWidth="2xl"
    >
      <div className="space-y-6">
        {/* Header overview banner */}
        <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800">
          <div className="flex items-center justify-between gap-4 mb-2">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: project.color }}
              />
              <span className="text-xs font-semibold capitalize text-neutral-800 dark:text-neutral-200">
                Status: {project.status.replace('_', ' ')}
              </span>
            </div>
            <span className="text-xs font-mono font-bold tabular-nums text-neutral-900 dark:text-neutral-100">
              {progress}% Completed
            </span>
          </div>

          <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-3">
            {project.description}
          </p>

          <ProgressBar value={progress} color={project.color} heightClass="h-2" />

          <div className="mt-3 flex items-center justify-between text-[11px] text-neutral-500 font-mono">
            <span>Started: {formatNiceDate(project.startDate)}</span>
            <span>Target Deadline: {formatNiceDate(project.deadline)}</span>
          </div>
        </div>

        {/* Milestones Section */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-2">
            Milestones ({completedMilestones.length}/{milestones.length})
          </h4>
          <div className="space-y-2">
            {milestones.length === 0 ? (
              <p className="text-xs text-neutral-400">No milestones set for this project.</p>
            ) : (
              milestones.map((ms) => (
                <div
                  key={ms.id}
                  onClick={() => toggleProjectMilestone(project.id, ms.id)}
                  className={`flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition-colors ${
                    ms.completed
                      ? 'border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/40 opacity-70'
                      : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-4 h-4 rounded-xs border flex items-center justify-center ${
                        ms.completed
                          ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 border-neutral-900 dark:border-white'
                          : 'border-neutral-300 dark:border-neutral-600'
                      }`}
                    >
                      {ms.completed && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span
                      className={`text-xs ${
                        ms.completed
                          ? 'line-through text-neutral-400'
                          : 'font-medium text-neutral-800 dark:text-neutral-200'
                      }`}
                    >
                      {ms.title}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-neutral-400">
                    {formatNiceDate(ms.targetDate)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Linked Tasks Section */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Linked Tasks ({completedTasks.length}/{linkedTasks.length})
            </h4>
          </div>

          <div className="space-y-2 mb-3">
            {linkedTasks.length === 0 ? (
              <p className="text-xs text-neutral-400">No tasks linked yet.</p>
            ) : (
              linkedTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between p-2.5 rounded-lg border border-neutral-100 dark:border-neutral-800 bg-white dark:bg-neutral-850"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => toggleTaskCompleted(task.id)}
                      className={`w-4 h-4 rounded-xs border flex items-center justify-center shrink-0 cursor-pointer ${
                        task.status === 'completed'
                          ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 border-neutral-900 dark:border-white'
                          : 'border-neutral-300 dark:border-neutral-600'
                      }`}
                    >
                      {task.status === 'completed' && <Check className="w-3 h-3 stroke-[3]" />}
                    </button>
                    <span
                      className={`text-xs truncate ${
                        task.status === 'completed'
                          ? 'line-through text-neutral-400'
                          : 'text-neutral-800 dark:text-neutral-200 font-medium'
                      }`}
                    >
                      {task.title}
                    </span>
                  </div>
                  <PriorityIndicator priority={task.priority} />
                </div>
              ))
            )}
          </div>

          {/* Quick add task to project form */}
          <form onSubmit={handleCreateTask} className="flex items-center gap-2">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Add next action for this project..."
              className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
            />
            <button
              type="submit"
              className="px-3 py-1.5 text-xs font-medium bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:text-neutral-900 rounded-lg transition-colors cursor-pointer shrink-0"
            >
              Add Task
            </button>
          </form>
        </div>

        {/* Linked Notes preview */}
        {linkedNotes.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-2">
              Project Knowledge & Specs ({linkedNotes.length})
            </h4>
            <div className="space-y-2">
              {linkedNotes.map((note) => (
                <div
                  key={note.id}
                  onClick={() => {
                    onClose();
                    setCurrentMode('notes');
                  }}
                  className="p-2.5 rounded-lg border border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/40 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2 text-xs font-medium text-neutral-900 dark:text-neutral-100 mb-1">
                    <FileText className="w-3.5 h-3.5 text-neutral-400" />
                    <span>{note.title}</span>
                  </div>
                  <p className="text-[11px] text-neutral-500 line-clamp-1">
                    {note.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer controls */}
        <div className="flex items-center justify-between pt-4 border-t border-neutral-100 dark:border-neutral-800">
          <button
            type="button"
            onClick={handleDelete}
            className="flex items-center gap-1.5 text-xs text-rose-500 hover:text-rose-700 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Project</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(project);
              }}
              className="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              Edit Project Settings
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 text-xs font-medium text-white bg-neutral-900 dark:bg-neutral-100 dark:text-neutral-900 rounded-lg hover:bg-neutral-800 dark:hover:bg-white transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
