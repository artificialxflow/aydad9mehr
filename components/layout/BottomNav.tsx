'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, LayoutGrid, FileText, User } from 'lucide-react';
import { AppIcon } from '@/components/ui/AppIcon';
import { useApp } from '@/context/AppContext';
import { citizenPaths, type CitizenTab } from '@/lib/navigation';

interface BottomNavProps {
  isInsideFrame?: boolean;
}

const navItems: { id: CitizenTab; label: string; icon: typeof Home; href: string }[] = [
  { id: 'home', label: 'خانه', icon: Home, href: citizenPaths.home },
  { id: 'services', label: 'خدمات', icon: LayoutGrid, href: citizenPaths.services },
  { id: 'cases', label: 'پرونده‌ها', icon: FileText, href: citizenPaths.cases },
  { id: 'profile', label: 'پروفایل', icon: User, href: citizenPaths.profile },
];

export function BottomNav({ isInsideFrame = false }: BottomNavProps) {
  const pathname = usePathname();
  const { isSOSActive } = useApp();

  if (isSOSActive) {
    return null;
  }

  return (
    <nav
      className={`${
        isInsideFrame ? 'relative w-full' : 'fixed bottom-0 left-0 right-0 z-40'
      } bg-elevated/95 backdrop-blur-xl border-t border-purple-500/15 px-3 py-1.5 shadow-2xl safe-area-bottom`}
    >
      <div className="max-w-md mx-auto grid grid-cols-4 items-center h-16">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.id === 'home'
              ? pathname === citizenPaths.home || pathname === citizenPaths.safety
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.id}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1 rounded-xl transition-all duration-200 relative ${
                isActive ? 'text-purple-400 font-semibold' : 'text-muted hover:text-foreground'
              }`}
            >
              {isActive && (
                <div className="absolute -top-1.5 w-7 h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-purple-400 rounded-full shadow-[0_0_8px_rgba(236,72,153,0.8)]" />
              )}
              <div
                className={`p-1.5 rounded-xl transition-all ${
                  isActive ? 'bg-purple-600/20 text-purple-400 scale-105' : 'text-muted'
                }`}
              >
                <AppIcon
                  icon={Icon}
                  size="md"
                  className={isActive ? 'stroke-[2.5]' : 'stroke-[1.8]'}
                />
              </div>
              <span className="text-[11px] tracking-tight mt-0.5 whitespace-nowrap">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
