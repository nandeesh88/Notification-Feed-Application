'use client';

import React, { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';

interface NavbarProps {
  unreadCount: number;
  onBellClick: () => void;
  shouldAnimate?: boolean;
}

const Navbar = React.memo(function Navbar({ unreadCount, onBellClick, shouldAnimate }: NavbarProps) {
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (shouldAnimate) {
      setIsAnimating(true);
      const timer = setTimeout(() => setIsAnimating(false), 500);
      return () => clearTimeout(timer);
    }
  }, [shouldAnimate]);

  return (
    <nav className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo/Title */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
            <span className="text-white font-serif font-bold">R</span>
          </div>
          <h1 className="font-serif font-bold text-2xl text-foreground hidden sm:block tracking-tight">
            Restaurant
          </h1>
        </div>

        {/* Center - Tagline */}
        <div className="hidden md:block text-center">
          <p className="text-sm text-muted-foreground">Task Management Dashboard</p>
        </div>

        {/* Bell Icon with Badge */}
        <button
          onClick={onBellClick}
          className={`relative p-2 rounded-lg hover:bg-accent/10 transition-colors group ${
            isAnimating ? 'animate-bell-shake' : ''
          }`}
          aria-label="View notifications"
        >
          <Bell className="w-5 h-5 text-foreground group-hover:text-accent transition-colors" />
          
          {unreadCount > 0 && (
            <>
              {/* Badge */}
              <div className="absolute top-0 right-0 min-w-5 h-5 rounded-full bg-destructive dark:bg-red-600 flex items-center justify-center">
                <span className="text-xs font-bold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              </div>
              
              {/* Pulse Ring Animation */}
              <div className="absolute top-0 right-0 min-w-5 h-5 rounded-full pulse-ring opacity-70" />
            </>
          )}
        </button>
      </div>
    </nav>
  );
});

export default Navbar;
