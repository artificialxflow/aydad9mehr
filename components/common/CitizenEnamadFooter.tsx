import { EnamadTrustSeal } from '@/components/common/EnamadTrustSeal';

/** فوتر سبک اینماد برای صفحات اپ شهروند (بالای BottomNav) */
export function CitizenEnamadFooter() {
  return (
    <footer className="pt-4 pb-2 border-t border-border flex flex-col items-center gap-2 text-center min-w-0">
      <p className="text-[10px] text-muted">نماد اعتماد الکترونیکی</p>
      <EnamadTrustSeal />
    </footer>
  );
}
