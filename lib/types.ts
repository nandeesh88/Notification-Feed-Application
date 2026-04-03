export type NotificationType = 'payment' | 'message' | 'task_overdue' | 'task_completed' | 'reminder' | 'alert';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  timestamp: Date;
  read: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed';
  dueDate: Date;
  priority: 'low' | 'medium' | 'high';
  progress?: number;
  assignee?: string;
  isOverdue?: boolean;
}
