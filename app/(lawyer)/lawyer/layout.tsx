'use client';

import { Header } from '@/components/layout/Header';

export default function LawyerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#0B1020] text-white flex flex-col">
      <Header />
      <main className="flex-1">{children}</main>
    </div>
  );
}
