'use client';

import React, { useState, useEffect } from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: number;
  trend?: { value: number; direction: 'up' | 'down' };
  iconColor: string;
}

const StatCard = React.memo(function StatCard({
  icon: Icon,
  label,
  value,
  trend,
  iconColor,
}: StatCardProps) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let current = 0;
    const duration = 600; // 600ms
    const steps = 20;
    const stepDuration = duration / steps;
    const increment = Math.ceil(value / steps);
    let step = 0;

    const interval = setInterval(() => {
      step++;
      current += increment;
      if (step >= steps || current >= value) {
        setDisplayValue(value);
        clearInterval(interval);
      } else {
        // ease-out quad: 1 - (1 - progress)^2
        const progress = step / steps;
        const easeProgress = 1 - Math.pow(1 - progress, 2);
        setDisplayValue(Math.floor(value * easeProgress));
      }
    }, stepDuration);

    return () => clearInterval(interval);
  }, [value]);

  return (
    <div className="bg-white dark:bg-slate-950 rounded-xl border border-border p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-lg ${iconColor}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        {trend && (
          <div
            className={`text-sm font-semibold flex items-center gap-1 ${
              trend.direction === 'up' ? 'text-success' : 'text-destructive'
            }`}
          >
            {trend.direction === 'up' ? '↑' : '↓'} {trend.value}%
          </div>
        )}
      </div>

      <div className="mb-2">
        <p className="text-muted-foreground text-sm font-medium">{label}</p>
        <p className="font-serif text-3xl font-bold text-foreground">
          {displayValue.toLocaleString()}
        </p>
      </div>
    </div>
  );
});

export default StatCard;
