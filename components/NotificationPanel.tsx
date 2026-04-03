'use client';

import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { Notification, NotificationType } from '@/lib/types';
import NotificationCard from './NotificationCard';
import { X, CheckCheck, ArrowUp } from 'lucide-react';

interface NotificationPanelProps {
  notifications: Notification[];
  isOpen: boolean;
  onClose: () => void;
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  newNotificationIds?: Set<string>;
  batchedNewCount?: number;
  onDismissNewNotifications?: () => void;
}

type FilterType = 'all' | 'unread' | NotificationType;

const FILTER_TABS: { label: string; value: FilterType }[] = [
  { label: 'All', value: 'all' },
  { label: 'Unread', value: 'unread' },
  { label: 'Payment', value: 'payment' },
  { label: 'Message', value: 'message' },
  { label: 'Task Alerts', value: 'task_overdue' },
];

const NotificationPanel = React.memo(function NotificationPanel({
  notifications,
  isOpen,
  onClose,
  onMarkAsRead,
  onMarkAllAsRead,
  newNotificationIds = new Set(),
  batchedNewCount = 0,
  onDismissNewNotifications,
}: NotificationPanelProps) {
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showNewBadge, setShowNewBadge] = useState(batchedNewCount > 0);
  const [visibleCount, setVisibleCount] = useState(20);

  useEffect(() => {
    setShowNewBadge(batchedNewCount > 0);
  }, [batchedNewCount]);

  // Escape key to close panel
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Group notifications by date
  const groupedNotifications = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today.getTime() - 24 * 60 * 60000);
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60000);

    let filtered = notifications;
    if (activeFilter === 'unread') {
      filtered = notifications.filter((n) => !n.read);
    } else if (activeFilter !== 'all') {
      filtered = notifications.filter((n) => n.type === activeFilter);
    }

    // SCALE NOTE: At 2,000+ items, replace this grouping logic with
    // a windowed virtual list (e.g. react-window <FixedSizeList>).
    // The data layer (flat notifications array) is intentionally kept simple —
    // we only need to swap the render layer for performance at scale.
    const groups: Record<string, Notification[]> = {
      today: [],
      yesterday: [],
      week: [],
      older: [],
    };

    filtered.forEach((n) => {
      const notifDate = new Date(n.timestamp);
      notifDate.setHours(0, 0, 0, 0);

      if (notifDate.getTime() === today.getTime()) {
        groups.today.push(n);
      } else if (notifDate.getTime() === yesterday.getTime()) {
        groups.yesterday.push(n);
      } else if (notifDate.getTime() > weekAgo.getTime()) {
        groups.week.push(n);
      } else {
        groups.older.push(n);
      }
    });

    return groups;
  }, [notifications, activeFilter]);

  // Count notifications by type
  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    notifications.forEach((n) => {
      if (n.type === 'task_overdue' || n.type === 'task_completed') {
        counts['task_overdue'] = (counts['task_overdue'] || 0) + 1;
      } else {
        counts[n.type] = (counts[n.type] || 0) + 1;
      }
    });
    return counts;
  }, [notifications]);

  const unreadCount = useMemo(() => {
    return notifications.filter((n) => !n.read).length;
  }, [notifications]);

  const scrollToTop = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    setShowNewBadge(false);
    if (onDismissNewNotifications) {
      onDismissNewNotifications();
    }
  }, [onDismissNewNotifications]);

  if (!isOpen) return null;

  const renderDateGroup = (label: string, notifs: Notification[]) => {
    if (notifs.length === 0) return null;

    return (
      <div key={label}>
        <div className="flex items-center gap-3 px-4 py-3 mt-2">
          <div className="flex-1 h-px bg-border" />
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {label}
          </span>
          <div className="flex-1 h-px bg-border" />
        </div>
        <div className="space-y-2 px-4">
          {notifs.map((notification) => (
            <NotificationCard
              key={notification.id}
              notification={notification}
              isNew={newNotificationIds.has(notification.id)}
              onMarkAsRead={onMarkAsRead}
            />
          ))}
        </div>
      </div>
    );
  };

  const totalNotifications = Object.values(groupedNotifications).reduce((sum, arr) => sum + arr.length, 0);

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/20 z-40 transition-opacity duration-300"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div className="slide-in-right fixed right-0 top-0 bottom-0 w-screen max-w-full sm:w-96 bg-white dark:bg-slate-900 shadow-2xl z-50 flex flex-col border-l border-border overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-background/50 backdrop-blur-sm flex-shrink-0">
          <div>
            <h2 className="font-serif font-bold text-xl text-foreground tracking-tight">
              Notifications
            </h2>
            {unreadCount > 0 && (
              <span className="inline-block mt-1 px-2.5 py-0.5 bg-accent text-accent-foreground text-xs font-semibold rounded-full">
                {unreadCount} unread
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={onMarkAllAsRead}
                className="p-2 hover:bg-accent/10 rounded-lg transition-colors"
                title="Mark all as read"
                aria-label="Mark all notifications as read"
              >
                <CheckCheck className="w-4 h-4 text-muted-foreground hover:text-accent" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 hover:bg-accent/10 rounded-lg transition-colors"
              aria-label="Close notifications panel"
            >
              <X className="w-4 h-4 text-muted-foreground hover:text-foreground" />
            </button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 px-4 py-3 border-b border-border overflow-x-auto flex-shrink-0">
          {FILTER_TABS.map((tab) => {
            let count = 0;
            if (tab.value === 'all') {
              count = notifications.length;
            } else if (tab.value === 'unread') {
              count = unreadCount;
            } else {
              count = typeCounts[tab.value] || 0;
            }

            return (
              <button
                key={tab.value}
                onClick={() => setActiveFilter(tab.value)}
                className={`whitespace-nowrap px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 flex-shrink-0 ${
                  activeFilter === tab.value
                    ? 'bg-accent text-accent-foreground shadow-sm'
                    : 'bg-muted text-muted-foreground hover:bg-accent/20'
                }`}
              >
                {tab.label}
                {count > 0 && <span className="ml-1.5 font-semibold">({count})</span>}
              </button>
            );
          })}
        </div>

        {/* New Notifications Toast */}
        {showNewBadge && batchedNewCount > 0 && (
          <div className="slide-down px-4 py-3 bg-destructive/10 border-b border-destructive/20 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <ArrowUp className="w-4 h-4 text-destructive flex-shrink-0" />
              <button
                onClick={scrollToTop}
                className="text-sm font-medium text-destructive hover:text-destructive/80 transition-colors"
              >
                {batchedNewCount} new {batchedNewCount === 1 ? 'notification' : 'notifications'}
              </button>
            </div>
            <button
              onClick={() => setShowNewBadge(false)}
              className="text-destructive/60 hover:text-destructive transition-colors flex-shrink-0"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto" ref={scrollRef}>
          {totalNotifications > 0 ? (
            <div className="pb-4">
              {renderDateGroup('Today', groupedNotifications.today.slice(0, visibleCount))}
              {renderDateGroup('Yesterday', groupedNotifications.yesterday.slice(0, Math.max(0, visibleCount - groupedNotifications.today.length)))}
              {renderDateGroup('Earlier This Week', groupedNotifications.week.slice(0, Math.max(0, visibleCount - groupedNotifications.today.length - groupedNotifications.yesterday.length)))}
              {renderDateGroup('Older', groupedNotifications.older.slice(0, Math.max(0, visibleCount - groupedNotifications.today.length - groupedNotifications.yesterday.length - groupedNotifications.week.length)))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-6">
              <div className="text-6xl mb-4 opacity-20">📭</div>
              <div className="text-muted-foreground">
                <p className="font-medium mb-1 font-serif">
                  {activeFilter === 'unread'
                    ? 'All caught up!'
                    : `No ${FILTER_TABS.find(t => t.value === activeFilter)?.label.toLowerCase()} notifications`}
                </p>
                <p className="text-sm">
                  {activeFilter === 'unread'
                    ? 'You&apos;ve read all your notifications'
                    : 'They&apos;ll show up here as they come in'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {totalNotifications > 0 && (
          <div className="border-t border-border px-4 py-3 bg-background/50 flex-shrink-0 space-y-3">
            {visibleCount < notifications.length && (
              <button
                onClick={() => setVisibleCount((prev) => prev + 20)}
                className="w-full py-2 px-3 rounded-lg bg-accent/20 hover:bg-accent/30 text-accent font-medium text-sm transition-colors"
              >
                Load More
              </button>
            )}
            <div className="text-xs text-muted-foreground text-center">
              Showing {Math.min(visibleCount, totalNotifications)} of {notifications.length} total
            </div>
          </div>
        )}
      </div>
    </>
  );
});

export default NotificationPanel;
