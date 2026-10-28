'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import {
  Bell,
  MapPin,
  PhoneCall,
  Share2,
  Bot,
  ArrowLeft,
  AlertTriangle,
  Headphones,
  ShieldCheck,
  BookOpen,
  Scale,
  Plus,
  ChevronDown,
} from 'lucide-react';
import { AIAssistantDrawer } from './AIAssistantDrawer';
import { DangerReportModal } from './DangerReportModal';
import { CitizenSOSHero } from './CitizenSOSHero';
import { EmergencySafetyToggles } from './EmergencySafetyToggles';
import { CarDangerCard } from './CarDangerCard';
import { EmergencyQuickActions } from './EmergencyQuickActions';
import { EmergencyContactsStrip } from './EmergencyContactsStrip';
import { SafePlacesSection } from './SafePlacesSection';
import { UserAvatar } from '@/components/common/UserAvatar';
import { formatFaRating } from '@/lib/format/fa';

export const HomeScreen: React.FC = () => {
  const router = useRouter();
  const {
    isLiveLocationActive,
    toggleLiveLocation,
    specialists,
    setSelectedLawyerForBooking,
    setNewProjectModalOpen,
    setVirtualCompanionModalOpen,
    setHelpSupportModalOpen,
    setSelectedServiceCategory,
    setServiceDetailModalOpen,
    showToast,
    setPersonalInfoModalOpen,
    currentUser,
    authHydrated,
  } = useApp();

  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState(false);
  const [isDangerModalOpen, setIsDangerModalOpen] = useState(false);
  const [moreServicesOpen, setMoreServicesOpen] = useState(false);

  useEffect(() => {
    const scrollToHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (!hash) return;
      window.setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    };
    scrollToHash();
    window.addEventListener('hashchange', scrollToHash);
    return () => window.removeEventListener('hashchange', scrollToHash);
  }, []);

  const scrollToSafePlaces = () => {
    document.getElementById('safe-places')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-4 pb-28 md:pb-12 max-w-md mx-auto px-3.5 pt-2">
      <div className="flex items-center justify-between py-2">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-900/40">
            <ShieldCheck className="w-5 h-5 text-foreground" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-black tracking-tight text-foreground">آیداد</span>
              <span className="text-[10px] text-purple-400 font-mono">Aydad</span>
            </div>
            <span className="text-[10px] text-muted block -mt-0.5">امنیت در کنار شما</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => showToast('شما هیچ اعلان خوانده‌نشده‌ای ندارید', 'info')}
            className="relative w-9 h-9 rounded-2xl bg-surface hover:bg-foreground/10 border border-border flex items-center justify-center text-muted-2 transition-colors"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500" />
          </button>

          <button
            type="button"
            onClick={() => setPersonalInfoModalOpen(true)}
            className="rounded-2xl border border-purple-500/30"
            disabled={!authHydrated}
          >
            {authHydrated ? (
              <UserAvatar
                name={currentUser.name}
                src={currentUser.avatar}
                className="w-9 h-9 rounded-2xl"
              />
            ) : (
              <div className="w-9 h-9 rounded-2xl bg-foreground/10 animate-pulse" aria-hidden />
            )}
          </button>
        </div>
      </div>

      <CitizenSOSHero />

      <section id="emergency" className="scroll-mt-2 space-y-3.5 pt-1">
        <h2 className="text-xs font-bold text-red-400/90 px-1">اقدامات اضطراری — همه در این صفحه</h2>

        <EmergencySafetyToggles />
        <CarDangerCard />
        <EmergencyQuickActions />
        <EmergencyContactsStrip />
        <SafePlacesSection />
      </section>

      <section className="pt-2 border-t border-border">
        <button
          type="button"
          onClick={() => setMoreServicesOpen((v) => !v)}
          className="w-full flex items-center justify-between py-2 text-right"
        >
          <span className="text-sm font-bold text-muted">سایر خدمات و پشتیبانی (غیرفوری)</span>
          <ChevronDown className={`w-5 h-5 text-muted transition-transform ${moreServicesOpen ? 'rotate-180' : ''}`} />
        </button>

        {moreServicesOpen && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={scrollToSafePlaces}
                className="p-3 rounded-2xl bg-surface border border-border flex flex-col items-center text-center"
              >
                <div className="w-10 h-10 rounded-2xl bg-purple-600/20 text-purple-400 flex items-center justify-center mb-1.5">
                  <MapPin className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-foreground">مکان امن</span>
              </button>

              <button
                type="button"
                onClick={() => setVirtualCompanionModalOpen(true)}
                className="p-3 rounded-2xl bg-surface border border-border flex flex-col items-center text-center"
              >
                <div className="w-10 h-10 rounded-2xl bg-blue-600/20 text-blue-400 flex items-center justify-center mb-1.5">
                  <PhoneCall className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-foreground">همراه مجازی</span>
              </button>

              <button
                type="button"
                onClick={toggleLiveLocation}
                className={`p-3 rounded-2xl border flex flex-col items-center text-center ${
                  isLiveLocationActive ? 'bg-emerald-950/20 border-emerald-500/30' : 'bg-surface border-border'
                }`}
              >
                <div className="w-10 h-10 rounded-2xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center mb-1.5">
                  <Share2 className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-foreground">اشتراک موقعیت</span>
              </button>
            </div>

            <div
              role="button"
              tabIndex={0}
              onClick={() => setIsAiDrawerOpen(true)}
              onKeyDown={(e) => e.key === 'Enter' && setIsAiDrawerOpen(true)}
              className="bg-surface rounded-3xl p-3.5 border border-purple-500/25 cursor-pointer flex items-center justify-between gap-3 text-right"
            >
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center text-white">
                  <Bot className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-foreground">مشکل یا سوالی دارید؟</h4>
                  <p className="text-[11px] text-muted mt-0.5">با هوش مصنوعی آیداد صحبت کنید</p>
                </div>
              </div>
              <ArrowLeft className="w-4 h-4 text-purple-400" />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setIsDangerModalOpen(true)}
                className="p-3.5 rounded-2xl bg-surface border border-border text-right flex items-start gap-3"
              >
                <AlertTriangle className="w-4 h-4 text-purple-400 mt-1" />
                <div>
                  <span className="text-xs font-bold text-foreground block">گزارش خطر</span>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setHelpSupportModalOpen(true)}
                className="p-3.5 rounded-2xl bg-surface border border-border text-right flex items-start gap-3"
              >
                <Headphones className="w-4 h-4 text-blue-400 mt-1" />
                <div>
                  <span className="text-xs font-bold text-foreground block">پشتیبانی فوری</span>
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedServiceCategory('training');
                  setServiceDetailModalOpen(true);
                }}
                className="p-3.5 rounded-2xl bg-surface border border-border text-right flex items-start gap-3"
              >
                <BookOpen className="w-4 h-4 text-emerald-400 mt-1" />
                <div>
                  <span className="text-xs font-bold text-foreground block">آموزش و آگاهی</span>
                </div>
              </button>
              <button
                type="button"
                onClick={() => router.push('/services')}
                className="p-3.5 rounded-2xl bg-surface border border-border text-right flex items-start gap-3"
              >
                <Scale className="w-4 h-4 text-purple-400 mt-1" />
                <div>
                  <span className="text-xs font-bold text-foreground block">مشاوره حقوقی</span>
                </div>
              </button>
            </div>

            <div className="bg-surface rounded-3xl p-4 border border-purple-500/20 text-right">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold text-foreground">وکلای فریلنسر</h3>
                <button
                  type="button"
                  onClick={() => setNewProjectModalOpen(true)}
                  className="px-2.5 py-1 rounded-xl bg-purple-600/20 text-purple-300 text-[10px] font-bold border border-purple-500/30 flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  ثبت پرونده
                </button>
              </div>
              {specialists.slice(0, 1).map((lawyer) => (
                <div key={lawyer.id} className="bg-elevated rounded-2xl p-3 border border-border flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <UserAvatar
                      name={lawyer.name}
                      src={lawyer.avatar}
                      className="w-10 h-10 rounded-xl"
                    />
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-foreground block truncate">{lawyer.name}</span>
                      <span className="text-[10px] text-muted block truncate">{lawyer.title}</span>
                      <span className="text-[10px] text-amber-400/90 block">{formatFaRating(lawyer.rating)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedLawyerForBooking(lawyer)}
                    className="px-3 py-1.5 rounded-xl bg-purple-600 text-white text-[11px] font-bold shrink-0"
                  >
                    مشاوره
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <AIAssistantDrawer isOpen={isAiDrawerOpen} onClose={() => setIsAiDrawerOpen(false)} />
      <DangerReportModal isOpen={isDangerModalOpen} onClose={() => setIsDangerModalOpen(false)} />
    </div>
  );
};
