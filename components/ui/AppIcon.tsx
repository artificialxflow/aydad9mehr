import type { LucideIcon } from 'lucide-react';
import { iconSizeClass, type IconSize } from '@/lib/ui/icons';

type AppIconProps = {
  icon: LucideIcon;
  size?: IconSize;
  className?: string;
};

export function AppIcon({ icon: Icon, size = 'md', className = '' }: AppIconProps) {
  const base = iconSizeClass(size);
  return <Icon className={className ? `${base} ${className}` : base} aria-hidden />;
}
