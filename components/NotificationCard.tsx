'use client';

import React, { useState, useEffect } from 'react';
import { Notification } from '@/lib/types';
import {
  CreditCard,
  MessageSquare,
  AlertCircle,
  CheckCircle,
  Clock,
  AlertTriangle,
} from 'lucide-react';

interface NotificationCardProps {
  notification: Notification;
  isNew?: boolean;
  onMarkAsRead?: (id: string) => void;
  isFlashing?: boolean;
}

const getIconAndColors = (type: string) => {
  switch (type) {
    case 'payment':
      return {
        icon: CreditCard,
        bgColor: 'bg-amber-50 dark:bg-amber-950/30',
        iconColor: 'text-amber-600 dark:text-amber-400',
        pillBg: 'bg-amber-100 dark:bg-amber-900/50',
        pillText: 'text-amber-700 dark:text-amber-300',
        borderColor: 'border-amber-200 dark:border-amber-800',
        label: 'Payment',
      };
    case 'message':
      return {
        icon: MessageSquare,
        bgColor: 'bg-emerald-50 dark:bg-emerald-950/30',
        iconColor: 'text-emerald-600 dark:text-emerald-400',
        pillBg: 'bg-emerald-100 dark:bg-emerald-900/50',
        pillText: 'text-emerald-700 dark:text-emerald-300',
        borderColor: 'border-emerald-200 dark:border-emerald-800',
        label: 'Message',
      };
    case 'task_completed':
      return {
        icon: CheckCircle,
        bgColor: 'bg-green-50 dark:bg-green-950/30',
        iconColor: 'text-green-600 dark:text-green-400',
        pillBg: 'bg-green-100 dark:bg-green-900/50',
        pillText: 'text-green-700 dark:text-green-300',
        borderColor: 'border-green-200 dark:border-green-800',
        label: 'Completed',
      };
    case 'task_overdue':
      return {
        icon: AlertTriangle,
        bgColor: 'bg-orange-50 dark:bg-orange-950/30',
        iconColor: 'text-orange-600 dark:text-orange-400',
        pillBg: 'bg-orange-100 dark:bg-orange-900/50',
        pillText: 'text-orange-700 dark:text-orange-300',
        borderColor: 'border-orange-200 dark:border-orange-800',
        label: 'Overdue',
      };
    case 'reminder':
      return {
        icon: Clock,
        bgColor: 'bg-blue-50 dark:bg-blue-950/30',
        iconColor: 'text-blue-600 dark:text-blue-400',
        pillBg: 'bg-blue-100 dark:bg-blue-900/50',
        pillText: 'text-blue-700 dark:text-blue-300',
        borderColor: 'border-blue-200 dark:border-blue-800',
        label: 'Reminder',
      };
    case 'alert':
      return {
        icon: AlertCircle,
        bgColor: 'bg-red-50 dark:bg-red-950/30',
        iconColor: 'text-red-600 dark:text-red-400',
        pillBg: 'bg-red-100 dark:bg-red-900/50',
        pillText: 'text-red-700 dark:text-red-300',
        borderColor: 'border-red-200 dark:border-red-800',
        label: 'Alert',
      };
    default:
      return {
        icon: AlertCircle,
        bgColor: 'bg-slate-50 dark:bg-slate-950/30',
        iconColor: 'text-slate-600 dark:text-slate-400',
        pillBg: 'bg-slate-100 dark:bg-slate-900/50',
        pillText: 'text-slate-700 dark:text-slate-300',
        borderColor: 'border-slate-200 dark:border-slate-800',
        label: 'Update',
      };
  }
};

const NotificationCard = React.memo(function NotificationCard({
  notification,
  isNew = false,
  onMarkAsRead,
}: NotificationCardProps) {
  const { icon: Icon, bgColor, iconColor, pillBg, pillText, borderColor, label } =
    getIconAndColors(notification.type);
  const [displayTime, setDisplayTime] = useState('just now');

  useEffect(() => {
    const updateTime = () => {
      const seconds = Math.floor((new Date().getTime() - notification.timestamp.getTime()) / 1000);
      
      if (seconds < 60) setDisplayTime('just now');
      else if (seconds < 3600) setDisplayTime(`${Math.floor(seconds / 60)}m ago`);
      else if (seconds < 86400) setDisplayTime(`${Math.floor(seconds / 3600)}h ago`);
      else if (seconds < 604800) setDisplayTime(`${Math.floor(seconds / 86400)}d ago`);
      else setDisplayTime(notification.timestamp.toLocaleDateString());
    };

    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, [notification.timestamp]);

  const handleClick = () => {
    if (!notification.read && onMarkAsRead) {
      onMarkAsRead(notification.id);
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`fade-in transition-all duration-300 cursor-pointer group`}
    >
      <div
        className={`
          relative p-4 rounded-lg border-l-4 transition-all duration-300
          ${notification.read ? 'bg-white dark:bg-slate-950 border-gray-200 dark:border-slate-800' : `${bgColor} border-l-amber-500 dark:border-l-amber-400 shadow-sm`}
          ${isNew ? 'flash-highlight' : ''}
          hover:shadow-md
        `}
      >
        <div className="flex items-start gap-3">
          <div className={`p-2 rounded-lg ${bgColor}`}>
            <Icon className={`w-5 h-5 ${iconColor}`} />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <h3 className="font-serif font-bold text-foreground text-base leading-snug tracking-tight">
                  {notification.title}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                  {notification.description}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between mt-2 gap-2">
              <span className={`text-xs px-2 py-1 rounded-full font-medium ${pillBg} ${pillText}`}>
                {label}
              </span>
              <span className="text-xs text-muted-foreground">
                {displayTime}
              </span>
            </div>
          </div>

          {!notification.read && (
            <div className="mt-1">
              <div className="w-2 h-2 rounded-full bg-amber-500 dark:bg-amber-400 flex-shrink-0" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

export default NotificationCard;
