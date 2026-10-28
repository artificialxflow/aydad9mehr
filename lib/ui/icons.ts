export type IconSize = 'xs' | 'sm' | 'md' | 'lg';

const SIZE_CLASS: Record<IconSize, string> = {
  xs: 'w-3.5 h-3.5',
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-6 h-6',
};

/** Tailwind size classes for Lucide icons — see UI-CONTRACT.md §4 */
export function iconSizeClass(size: IconSize = 'md'): string {
  return SIZE_CLASS[size];
}
