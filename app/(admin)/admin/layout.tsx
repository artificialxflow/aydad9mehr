'use client';

import { Header } from '@/components/layout/Header';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col min-w-0 overflow-x-clip">
      <Header />
      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
}
