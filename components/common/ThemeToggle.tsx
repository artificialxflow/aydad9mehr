'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

interface ThemeToggleProps {
  className?: string;
  compact?: boolean;
}

export function ThemeToggle({ className = '', compact = true }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={isDark ? 'حالت روز' : 'حالت شب'}
      aria-label={isDark ? 'فعال‌سازی حالت روز' : 'فعال‌سازی حالت شب'}
      className={
        className ||
        (compact
          ? 'w-9 h-9 rounded-2xl bg-surface border border-border flex items-center justify-center text-muted hover:text-foreground hover:bg-foreground/5 transition-colors'
          : 'inline-flex items-center gap-2 px-3 py-2 rounded-2xl bg-surface border border-border text-xs font-bold text-muted hover:text-foreground transition-colors')
      }
    >
      {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      {!compact && <span>{isDark ? 'حالت روز' : 'حالت شب'}</span>}
    </button>
  );
}
