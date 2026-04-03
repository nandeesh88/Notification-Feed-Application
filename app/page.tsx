'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { toast } from 'sonner';
import Navbar from '@/components/Navbar';
import NotificationPanel from '@/components/NotificationPanel';
import TaskCard from '@/components/TaskCard';
import StatCard from '@/components/StatCard';
import { Notification } from '@/lib/types';
import { MOCK_NOTIFICATIONS, MOCK_TASKS } from '@/lib/mock-data';
import { Users, ShoppingCart, TrendingUp, Wallet } from 'lucide-react';

export default function Home() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [tasks, setTasks] = useState(MOCK_TASKS);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [newNotificationIds, setNewNotificationIds] = useState<Set<string>>(new Set());
  const [batchedNewCount, setBatchedNewCount] = useState(0);
  const [shouldAnimateBell, setShouldAnimateBell] = useState(false);
  const [visibleNotificationCount, setVisibleNotificationCount] = useState(20);
  const notificationIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const toastQueueRef = useRef<Set<string>>(new Set());
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const initializedRef = useRef(false);

  // Initialize with fresh dates on client only (avoid hydration mismatch)
  useEffect(() => {
    if (!initializedRef.current) {
      setNotifications(MOCK_NOTIFICATIONS);
      initializedRef.current = true;
    }
  }, []);

  // Auto-generate new notifications every 10 seconds
  useEffect(() => {
    if (!initializedRef.current) return; // Don't start until initialized
    const generateNewNotification = () => {
      const notificationTypes = [
        'payment',
        'message',
        'task_completed',
        'task_overdue',
        'reminder',
        'alert',
      ] as const;
      const messages = {
        payment: {
          titles: ['Payment Received', 'Payment Processed'],
          descriptions: [
            'Table payment processed successfully',
            'Order payment completed',
          ],
        },
        message: {
          titles: ['New Message', 'Staff Note'],
          descriptions: [
            'New message from team',
            'Important update shared',
          ],
        },
        task_completed: {
          titles: ['Task Completed', 'Done'],
          descriptions: [
            'Task has been completed',
            'Work item finished',
          ],
        },
        task_overdue: {
          titles: ['Task Overdue', 'Urgent'],
          descriptions: [
            'Task is now overdue',
            'Action needed soon',
          ],
        },
        reminder: {
          titles: ['Reminder', 'Upcoming'],
          descriptions: [
            'Reminder for upcoming event',
            'Check scheduled item',
          ],
        },
        alert: {
          titles: ['Alert', 'Attention'],
          descriptions: [
            'System alert',
            'Important notice',
          ],
        },
      };

      const randomType =
        notificationTypes[Math.floor(Math.random() * notificationTypes.length)];
      const typeMessages = messages[randomType];
      const title =
        typeMessages.titles[
          Math.floor(Math.random() * typeMessages.titles.length)
        ];
      const description =
        typeMessages.descriptions[
          Math.floor(Math.random() * typeMessages.descriptions.length)
        ];

      const newNotification: Notification = {
        id: `${Date.now()}-${Math.random()}`,
        type: randomType,
        title,
        description,
        timestamp: new Date(),
        read: false,
      };

      setNotifications((prev) => [newNotification, ...prev.slice(0, 19)]);
      setShouldAnimateBell(true);
      setTimeout(() => setShouldAnimateBell(false), 500);

      // If panel is open, show highlight animation; if closed, batch for toast
      if (isPanelOpen) {
        setNewNotificationIds((prev) => new Set([...prev, newNotification.id]));
        setTimeout(() => {
          setNewNotificationIds((prev) => {
            const newSet = new Set(prev);
            newSet.delete(newNotification.id);
            return newSet;
          });
        }, 600);
      } else {
        // Batch new notifications while panel is closed
        setBatchedNewCount((prev) => prev + 1);
      }
    };

    notificationIntervalRef.current = setInterval(generateNewNotification, 10000);

    return () => {
      if (notificationIntervalRef.current) {
        clearInterval(notificationIntervalRef.current);
      }
      if (toastTimeoutRef.current) {
        clearTimeout(toastTimeoutRef.current);
      }
    };
  }, []);

  const unreadCount = useMemo(() => {
    return notifications.filter((n) => !n.read).length;
  }, [notifications]);

  const handleMarkAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const handleMarkAllAsRead = useCallback(() => {
    const unreadNotifications = notifications.filter((n) => !n.read);
    unreadNotifications.forEach((notif, index) => {
      setTimeout(() => {
        setNotifications((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
        );
      }, index * 50);
    });
    toast.success('All notifications marked as read');
  }, [notifications]);

  const handlePanelOpen = useCallback(() => {
    setIsPanelOpen(true);
    setBatchedNewCount(0);
  }, []);

  const handlePanelClose = useCallback(() => {
    setIsPanelOpen(false);
  }, []);

  return (
    <main className="min-h-screen bg-background">
      <Navbar unreadCount={unreadCount} onBellClick={handlePanelOpen} shouldAnimate={shouldAnimateBell} />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Greeting Section */}
        <div className="mb-8">
          <h1 className="font-serif text-5xl font-bold text-foreground mb-1 tracking-tight">
            Good evening, Chef
            <span className="ml-2">👋</span>
          </h1>
          <p className="text-muted-foreground">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={ShoppingCart}
            label="Tables Active"
            value={8}
            trend={{ value: 12, direction: 'up' }}
            iconColor="bg-accent"
          />
          <StatCard
            icon={TrendingUp}
            label="Orders Today"
            value={47}
            trend={{ value: 8, direction: 'up' }}
            iconColor="bg-success"
          />
          <StatCard
            icon={Users}
            label="Staff In"
            value={6}
            trend={{ value: 2, direction: 'down' }}
            iconColor="bg-secondary"
          />
          <StatCard
            icon={Wallet}
            label="Revenue Today"
            value={28400}
            trend={{ value: 15, direction: 'up' }}
            iconColor="bg-accent"
          />
        </div>

        {/* Tasks Section */}
        <div>
          <h2 className="font-serif text-3xl font-bold text-foreground mb-4 tracking-tight">
            Today&apos;s Tasks
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tasks.map((task, index) => (
              <TaskCard key={task.id} task={task} index={index} />
            ))}
          </div>
        </div>
      </div>

      {/* Notification Panel */}
      <NotificationPanel
        notifications={notifications}
        isOpen={isPanelOpen}
        onClose={handlePanelClose}
        onMarkAsRead={handleMarkAsRead}
        onMarkAllAsRead={handleMarkAllAsRead}
        newNotificationIds={newNotificationIds}
        batchedNewCount={batchedNewCount}
        onDismissNewNotifications={() => setBatchedNewCount(0)}
      />
    </main>
  );
}
