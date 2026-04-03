'use client';

import React, { useState, useEffect } from 'react';
import { Task } from '@/lib/types';
import { CheckCircle2, Circle, Clock } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  index?: number;
}

// CSS animations only - no framer-motion dependency
const getStatusIcon = (status: string) => {
  switch (status) {
    case 'completed':
      return <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />;
    case 'in-progress':
      return <Circle className="w-5 h-5 text-amber-600 dark:text-amber-400 fill-current" />;
    default:
      return <Circle className="w-5 h-5 text-slate-400 dark:text-slate-600" />;
  }
};

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'high':
      return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300';
    case 'medium':
      return 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300';
    case 'low':
      return 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300';
    default:
      return 'bg-slate-100 dark:bg-slate-900/30 text-slate-700 dark:text-slate-300';
  }
};

// Helper function that can run on both server and client
const getDisplayTime = (dueDate: Date): string => {
  const now = new Date();
  const diffMs = dueDate.getTime() - now.getTime();
  const diffMins = Math.round(diffMs / 60000);

  if (diffMins < 0) return 'Overdue';
  if (diffMins < 60) return `${Math.max(0, diffMins)}m`;
  if (diffMins < 1440) return `${Math.round(diffMins / 60)}h`;
  return `${Math.round(diffMins / 1440)}d`;
};

const TaskCard = React.memo(function TaskCard({ task, index = 0 }: TaskCardProps) {
  const isCompleted = task.status === 'completed';
  const [displayTime, setDisplayTime] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Only set time on client to avoid hydration mismatch
    setDisplayTime(getDisplayTime(task.dueDate));
    
    // Update every 30 seconds for real-time feel
    const interval = setInterval(() => {
      setDisplayTime(getDisplayTime(task.dueDate));
    }, 30000);
    
    return () => clearInterval(interval);
  }, [task.dueDate]);

  const getProgressBarColor = () => {
    if (task.isOverdue) return 'bg-destructive';
    if (task.status === 'completed') return 'bg-success';
    return 'bg-accent';
  };

  const animationDelay = index * 0.1;

  return (
    <div
      style={{
        animation: `fadeInUp 0.5s ease-out ${animationDelay}s both`,
      }}
      className={`
        rounded-lg border transition-all duration-300 p-4 overflow-hidden
        ${isCompleted ? 'bg-white dark:bg-slate-950 border-border' : 'bg-white dark:bg-slate-950 border-border'}
        hover:shadow-lg flex flex-col
      `}
    >
      <div className="space-y-3 flex-1">
        {/* Status Pill */}
        <div className="flex items-center gap-2">
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
              task.isOverdue
                ? 'bg-destructive/20 text-destructive'
                : task.status === 'completed'
                  ? 'bg-success/20 text-success'
                  : 'bg-accent/20 text-accent'
            }`}
          >
            {task.isOverdue ? 'Overdue' : task.status === 'completed' ? 'Done' : 'In Progress'}
          </span>
        </div>

        {/* Title and Description */}
        <div>
          <h3 className="font-serif font-bold text-foreground leading-tight">
            {task.title}
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            {task.description}
          </p>
        </div>

        {/* Assignee and Due Time */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            {task.assignee && <span>{task.assignee}</span>}
            {task.assignee && !isCompleted && <span>·</span>}
            {!isCompleted && mounted && displayTime && (
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>{displayTime}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      {task.progress !== undefined && (
        <div className="mt-4 space-y-1.5">
          <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full ${getProgressBarColor()}`}
              style={{
                width: `${task.progress}%`,
                animation: `slideInFromLeft 0.8s ease-out ${animationDelay + 0.3}s both`,
              }}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground font-medium">{task.progress}%</span>
          </div>
        </div>
      )}
    </div>
  );
});

export default TaskCard;
