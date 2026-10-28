'use client';

import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/layout/BottomNav';
import { useApp } from '@/context/AppContext';

export function CitizenShell({ children }: { children: React.ReactNode }) {
  const { viewDeviceFrame } = useApp();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Header />

      {viewDeviceFrame ? (
        <div className="flex-1 flex items-center justify-center p-4 lg:py-8 bg-foreground/10">
          <div className="relative w-[400px] h-[860px] rounded-[52px] bg-background border-[10px] border-slate-800 shadow-[0_0_60px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col">
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-5 bg-black rounded-full z-50 flex items-center justify-center">
              <div className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-800 ml-4" />
              <div className="w-2.5 h-2.5 rounded-full bg-surface-2" />
            </div>

            <div className="flex-1 overflow-y-auto pt-8 pb-24 scrollbar-none">
              {children}
            </div>

            <div className="relative z-40 w-full">
              <BottomNav isInsideFrame />
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 w-full flex flex-col">
          <main className="flex-1 max-w-4xl mx-auto w-full pb-24 md:pb-28 overflow-x-clip min-w-0">
            {children}
          </main>
          <BottomNav />
        </div>
      )}
    </div>
  );
}
