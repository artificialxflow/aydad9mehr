'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { adminPaths } from '@/lib/navigation';
import { useAdminTab } from '@/hooks/useRouteTabs';
import { UserAvatar } from '@/components/common/UserAvatar';
import { useApp } from '@/context/AppContext';
import {
  formatFaCount,
  formatFaNumber,
  formatFaPhone,
  phoneDisplayProps,
  toFaDigits,
} from '@/lib/format/fa';
import {
  EmergencyEvent,
  Specialist,
  User,
  BlogPost,
  EventStatus,
} from '@/types';
import {
  Activity,
  Users,
  AlertTriangle,
  Scale,
  Briefcase,
  FileText,
  Settings,
  Phone,
  Radio,
  Search,
  CheckCircle,
  XCircle,
  Eye,
  Filter,
  ArrowUpRight,
  TrendingUp,
  Clock,
  MapPin,
  Volume2,
  Send,
  Plus,
  Trash2,
  Edit,
  DollarSign,
  Shield,
  Layers,
  Check,
} from 'lucide-react';
import {
  fetchAdminAnalytics,
  fetchAdminStats,
  uploadAdminBlogCover,
  type AdminAnalytics,
} from '@/lib/platform/client';

const TYPE_COUNT_COLORS = [
  'text-red-400',
  'text-purple-400',
  'text-pink-400',
  'text-amber-400',
  'text-blue-400',
  'text-indigo-400',
  'text-rose-400',
  'text-cyan-400',
  'text-teal-400',
  'text-violet-400',
];

function barHeightPercent(count: number, max: number): string {
  if (max <= 0 || count <= 0) return '8%';
  return `${Math.max(10, Math.round((count / max) * 100))}%`;
}

export const AdminDashboard: React.FC = () => {
  const adminActiveTab = useAdminTab();
  const {
    events,
    updateEventStatus,
    specialists,
    approveSpecialist,
    rejectSpecialist,
    users,
    updateUserRole,
    refreshAdminPlatform,
    projects,
    proposals,
    blogPosts,
    addBlogPost,
    deleteBlogPost,
    siteSettings,
    updateSiteSettings,
    showToast,
  } = useApp();

  const [adminStats, setAdminStats] = useState<Record<string, number> | null>(null);
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);

  // Event modal state
  const [selectedEventForDetail, setSelectedEventForDetail] = useState<EmergencyEvent | null>(null);

  // Specialist review state
  const [specialistTabFilter, setSpecialistTabFilter] = useState<'pending' | 'active' | 'suspended'>('pending');
  const [selectedSpecialistDetail, setSelectedSpecialistDetail] = useState<Specialist | null>(null);

  // Users filter state
  const [userSearch, setUserSearch] = useState('');
  const [selectedUserDetail, setSelectedUserDetail] = useState<User | null>(null);

  // Blog modal state
  const [showAddArticleModal, setShowAddArticleModal] = useState(false);
  const [artTitle, setArtTitle] = useState('');
  const [artCategory, setArtCategory] = useState('حقوق کیفری بانوان');
  const [artSummary, setArtSummary] = useState('');
  const [artContent, setArtContent] = useState('');
  const [artAuthor, setArtAuthor] = useState('واحد حقوقی آیداد');
  const [artSlug, setArtSlug] = useState('');
  const [artCoverImage, setArtCoverImage] = useState('');
  const [artMetaTitle, setArtMetaTitle] = useState('');
  const [artMetaDescription, setArtMetaDescription] = useState('');
  const [artCoverUploading, setArtCoverUploading] = useState(false);

  // Settings form state
  const [settingsForm, setSettingsForm] = useState(siteSettings);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteSettings(settingsForm);
  };

  const handleAddArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!artTitle.trim() || !artContent.trim()) {
      showToast('لطفاً عنوان و متن مقاله را وارد کنید', 'danger');
      return;
    }

    addBlogPost({
      title: artTitle,
      category: artCategory,
      summary: artSummary || artTitle,
      content: artContent,
      author: artAuthor,
      date: 'امروز',
      readTime: '۴ دقیقه',
      published: true,
      slug: artSlug.trim() || undefined,
      coverImage: artCoverImage.trim() || undefined,
      metaTitle: artMetaTitle.trim() || undefined,
      metaDescription: artMetaDescription.trim() || undefined,
    });

    setArtTitle('');
    setArtSummary('');
    setArtContent('');
    setArtSlug('');
    setArtCoverImage('');
    setArtMetaTitle('');
    setArtMetaDescription('');
    setShowAddArticleModal(false);
  };

  const handleArtCoverChange = (file: File | undefined) => {
    if (!file) return;
    setArtCoverUploading(true);
    void uploadAdminBlogCover(file)
      .then((url) => {
        setArtCoverImage(url);
        showToast('تصویر شاخص آپلود شد', 'success');
      })
      .catch((err: Error) => showToast(err.message, 'danger'))
      .finally(() => setArtCoverUploading(false));
  };

  // Event statistics
  const activeEventsCount = events.filter((e) => e.status === 'ACTIVE').length;
  const pendingSpecialistsCount = specialists.filter((s) => s.status === 'pending').length;

  useEffect(() => {
    if (adminActiveTab !== 'dashboard') return;
    let cancelled = false;
    setDashboardLoading(true);
    void Promise.all([
      fetchAdminStats()
        .then((stats) => {
          if (!cancelled) setAdminStats(stats);
        })
        .catch((err: Error) => {
          if (!cancelled) showToast(err.message, 'danger');
        }),
      fetchAdminAnalytics()
        .then((data) => {
          if (!cancelled) setAnalytics(data);
        })
        .catch((err: Error) => {
          if (!cancelled) showToast(err.message, 'danger');
        }),
    ]).finally(() => {
      if (!cancelled) setDashboardLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [adminActiveTab, showToast]);

  useEffect(() => {
    if (adminActiveTab !== 'users') return;
    if (users.length > 0) return;
    refreshAdminPlatform();
  }, [adminActiveTab, users.length, refreshAdminPlatform]);

  const usersTotal = adminStats?.usersTotal ?? users.length;
  const usersLast7Days = adminStats?.usersLast7Days ?? 0;
  const eventsTotal = adminStats?.eventsTotal ?? events.length;
  const eventsActiveDisplay = adminStats?.eventsActive ?? activeEventsCount;
  const specialistsActiveCount =
    adminStats?.specialistsActive ?? specialists.filter((s) => s.status === 'active').length;
  const specialistsPendingCount = adminStats?.specialistsPending ?? pendingSpecialistsCount;
  const freelanceEscrowTotal = adminStats?.freelanceEscrowTotal ?? 0;

  const dailyBars = useMemo(() => {
    const trend = analytics?.dailyTrend ?? [];
    return trend.length > 12 ? trend.slice(-12) : trend;
  }, [analytics?.dailyTrend]);

  const dailyMax = useMemo(
    () => Math.max(1, ...dailyBars.map((b) => b.count)),
    [dailyBars],
  );
  const hourlyBars = analytics?.hourlyDistribution ?? [];
  const hourlyMax = useMemo(
    () => Math.max(1, ...hourlyBars.map((b) => b.count)),
    [hourlyBars],
  );
  const typeBreakdown = analytics?.byType ?? [];

  return (
    <div className="min-h-screen bg-background text-foreground min-w-0 overflow-x-clip">
      {/* Sub Header Navigation for Admin */}
      <div className="bg-surface-2 border-b border-border sticky top-[57px] z-30 min-w-0 overflow-x-clip shadow-md">
        <div className="max-w-7xl mx-auto w-full min-w-0 px-3 sm:px-4 py-2.5">
          <div className="w-full min-w-0 overflow-x-auto overscroll-x-contain scrollbar-none -mx-1 px-1">
            <div
              className="flex items-center gap-1.5 text-xs font-medium flex-nowrap w-max pe-2"
              role="tablist"
              aria-label="بخش‌های پنل مدیریت"
            >
            <Link href={adminPaths.dashboard}
              className={`px-2.5 sm:px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 ${
                adminActiveTab === 'dashboard'
                  ? 'bg-purple-600 text-white font-bold shadow-md'
                  : 'text-muted-2 hover:text-foreground hover:bg-foreground/5'
              }`}
            >
              <Activity className="w-4 h-4 shrink-0" />
              <span className="sm:hidden">داشبورد</span>
              <span className="hidden sm:inline">داشبورد و آمار کل</span>
            </Link>

            <Link href={adminPaths.events}
              className={`px-2.5 sm:px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all whitespace-nowrap relative shrink-0 ${
                adminActiveTab === 'events'
                  ? 'bg-purple-600 text-white font-bold shadow-md'
                  : 'text-muted-2 hover:text-foreground hover:bg-foreground/5'
              }`}
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span className="sm:hidden">رویدادها</span>
              <span className="hidden sm:inline">رویدادهای اضطراری</span>
              {activeEventsCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-red-500 text-white text-[10px] tabular-nums flex items-center justify-center font-bold">
                  {formatFaCount(activeEventsCount)}
                </span>
              )}
            </Link>

            <Link href={adminPaths.specialists}
              className={`px-2.5 sm:px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 ${
                adminActiveTab === 'specialists'
                  ? 'bg-purple-600 text-white font-bold shadow-md'
                  : 'text-muted-2 hover:text-foreground hover:bg-foreground/5'
              }`}
            >
              <Scale className="w-4 h-4 shrink-0" />
              <span className="sm:hidden">مدارک</span>
              <span className="hidden sm:inline">تأیید مدارک وکلا و متخصصان</span>
              {pendingSpecialistsCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 text-[10px] tabular-nums border border-amber-500/30">
                  {formatFaCount(pendingSpecialistsCount)} جدید
                </span>
              )}
            </Link>

            <Link href={adminPaths.freelance}
              className={`px-2.5 sm:px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 ${
                adminActiveTab === 'freelance'
                  ? 'bg-purple-600 text-white font-bold shadow-md'
                  : 'text-muted-2 hover:text-foreground hover:bg-foreground/5'
              }`}
            >
              <Briefcase className="w-4 h-4 shrink-0" />
              <span className="sm:hidden">پروژه‌ها</span>
              <span className="hidden sm:inline">پروژه‌ها و قراردادهای حقوقی</span>
            </Link>

            <Link href={adminPaths.users}
              className={`px-2.5 sm:px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 ${
                adminActiveTab === 'users'
                  ? 'bg-purple-600 text-white font-bold shadow-md'
                  : 'text-muted-2 hover:text-foreground hover:bg-foreground/5'
              }`}
            >
              <Users className="w-4 h-4 shrink-0" />
              <span className="sm:hidden">کاربران</span>
              <span className="hidden sm:inline">کاربران و شهروندان</span>
            </Link>

            <Link href={adminPaths.blog}
              className={`px-2.5 sm:px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 ${
                adminActiveTab === 'blog'
                  ? 'bg-purple-600 text-white font-bold shadow-md'
                  : 'text-muted-2 hover:text-foreground hover:bg-foreground/5'
              }`}
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span className="sm:hidden">وبلاگ</span>
              <span className="hidden sm:inline">مدیریت وبلاگ و آموزش</span>
            </Link>

            <Link href={adminPaths.settings}
              className={`px-2.5 sm:px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 ${
                adminActiveTab === 'settings'
                  ? 'bg-purple-600 text-white font-bold shadow-md'
                  : 'text-muted-2 hover:text-foreground hover:bg-foreground/5'
              }`}
            >
              <Settings className="w-4 h-4 shrink-0" />
              <span className="sm:hidden">تنظیمات</span>
              <span className="hidden sm:inline">تنظیمات سامانه</span>
            </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 sm:p-6 pb-28 md:pb-8 space-y-6">
        {/* ============================================================ */}
        {/* VIEW 1: DASHBOARD OVERVIEW */}
        {/* ============================================================ */}
        {adminActiveTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Top Stat Cards (from original screenshot + enhanced freelance metrics) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Card 1: Users */}
              <div className="bg-surface-2 rounded-3xl p-5 border border-border shadow-lg text-right">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-2 font-medium">کل کاربران سامانه</span>
                  <div className="p-2.5 rounded-2xl bg-blue-500/20 text-blue-400">
                    <Users className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-3 flex items-baseline gap-2 flex-wrap">
                  <span className="text-3xl font-black tabular-nums text-foreground">
                    {formatFaCount(usersTotal)}
                  </span>
                  <span className="text-xs text-emerald-400 font-medium">
                    {usersLast7Days > 0
                      ? `+${formatFaCount(usersLast7Days)} کاربر در ۷ روز اخیر`
                      : 'بدون کاربر جدید در ۷ روز اخیر'}
                  </span>
                </div>
              </div>

              {/* Card 2: Emergency Events */}
              <div className="bg-surface-2 rounded-3xl p-5 border border-border shadow-lg text-right">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-2 font-medium">رویدادهای اضطراری</span>
                  <div className="p-2.5 rounded-2xl bg-red-500/20 text-red-400">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-3 flex items-baseline gap-2 flex-wrap">
                  <span className="text-3xl font-black tabular-nums text-red-400">
                    {formatFaCount(eventsTotal)}
                  </span>
                  <span className="text-xs text-muted font-medium">
                    {formatFaCount(eventsActiveDisplay)} رویداد فعال هم‌اکنون
                  </span>
                </div>
              </div>

              {/* Card 3: Active Lawyers / Specialists */}
              <div className="bg-surface-2 rounded-3xl p-5 border border-border shadow-lg text-right">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-2 font-medium">وکلای فعال</span>
                  <div className="p-2.5 rounded-2xl bg-purple-500/20 text-purple-400">
                    <Scale className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-3 flex items-baseline gap-2 flex-wrap">
                  <span className="text-3xl font-black tabular-nums text-purple-400">
                    {formatFaCount(specialistsActiveCount)}
                  </span>
                  <span className="text-xs text-amber-400 font-medium">
                    {formatFaCount(specialistsPendingCount)} در انتظار بررسی
                  </span>
                </div>
              </div>

              {/* Card 4: Freelance Projects Escrow */}
              <div className="bg-surface-2 rounded-3xl p-5 border border-border shadow-lg text-right">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-2 font-medium">حجم پروژه‌های حقوقی</span>
                  <div className="p-2.5 rounded-2xl bg-emerald-500/20 text-emerald-400">
                    <Briefcase className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-3 flex items-baseline gap-2 flex-wrap">
                  <span className="text-2xl font-black tabular-nums text-emerald-400">
                    {formatFaNumber(freelanceEscrowTotal)}
                  </span>
                  <span className="text-xs text-muted font-medium">تومان (پروژه‌های باز)</span>
                </div>
              </div>
            </div>

            {/* Charts Grid: 30-Day trend + Hourly distribution (matching screenshot 1) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Chart 1: 30-day incident trends */}
              <div className="bg-surface-2 rounded-3xl p-6 border border-border shadow-lg text-right">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-purple-400" />
                    <span>روند رویدادهای اضطراری (۳۰ روز گذشته)</span>
                  </h3>
                  <span className="text-xs text-muted">
                    مجموع ۳۰ روز:{' '}
                    {formatFaCount(analytics?.eventsLast30DaysTotal ?? 0)} رویداد
                  </span>
                </div>

                {dashboardLoading && (
                  <p className="text-xs text-muted py-8 text-center">در حال بارگذاری نمودار…</p>
                )}
                {!dashboardLoading && dailyBars.length === 0 && (
                  <p className="text-xs text-muted py-8 text-center">رویدادی در ۳۰ روز گذشته ثبت نشده است.</p>
                )}
                {!dashboardLoading && dailyBars.length > 0 && (
                <div className="h-56 flex items-end justify-between gap-1 sm:gap-2 pt-6 pb-2 px-2 border-b border-border overflow-x-auto overscroll-x-contain">
                  {dailyBars.map((bar) => (
                    <div key={bar.label} className="flex-1 min-w-[28px] flex flex-col items-center gap-1.5 group cursor-default">
                      <span className="text-[10px] tabular-nums text-purple-300 opacity-0 group-hover:opacity-100 transition-opacity">
                        {formatFaCount(bar.count)}
                      </span>
                      <div
                        style={{ height: barHeightPercent(bar.count, dailyMax) }}
                        className="w-full bg-gradient-to-t from-purple-700 to-indigo-500 rounded-t-xl group-hover:from-purple-600 group-hover:to-pink-500 transition-all shadow-md"
                      />
                      <span className="text-[9px] text-muted truncate max-w-[45px] text-center mt-1">
                        {bar.label}
                      </span>
                    </div>
                  ))}
                </div>
                )}
              </div>

              {/* Chart 2: Hourly distribution */}
              <div className="bg-surface-2 rounded-3xl p-6 border border-border shadow-lg text-right">
                <div className="flex items-center justify-between mb-4 gap-2 flex-wrap">
                  <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-400" />
                    <span>توزیع زمانی رویدادها بر اساس ساعت روز</span>
                  </h3>
                  {analytics?.peakHoursLabel ? (
                    <span className="text-xs text-red-400 font-medium">{analytics.peakHoursLabel}</span>
                  ) : (
                    <span className="text-xs text-muted font-medium">۳۰ روز گذشته</span>
                  )}
                </div>

                {dashboardLoading && (
                  <p className="text-xs text-muted py-8 text-center">در حال بارگذاری…</p>
                )}
                {!dashboardLoading && hourlyBars.every((b) => b.count === 0) && (
                  <p className="text-xs text-muted py-8 text-center">دادهٔ ساعتی موجود نیست.</p>
                )}
                {!dashboardLoading && hourlyBars.some((b) => b.count > 0) && (
                <div className="h-56 flex items-end justify-between gap-1.5 pt-6 pb-2 px-2 border-b border-border">
                  {hourlyBars.map((bar) => (
                    <div key={bar.hour} className="flex-1 flex flex-col items-center gap-1 group cursor-default">
                      <span className="text-[10px] tabular-nums text-blue-300 opacity-0 group-hover:opacity-100 transition-opacity">
                        {formatFaCount(bar.count)}
                      </span>
                      <div
                        style={{ height: barHeightPercent(bar.count, hourlyMax) }}
                        className="w-full bg-gradient-to-t from-blue-700 to-cyan-500 rounded-t-xl group-hover:from-blue-600 group-hover:to-cyan-400 transition-all shadow-md"
                      />
                      <span className="text-[9px] text-muted tabular-nums mt-1">{toFaDigits(bar.hour)}</span>
                    </div>
                  ))}
                </div>
                )}
              </div>
            </div>

            {/* Event Type Breakdown */}
            <div className="bg-surface-2 rounded-3xl p-6 border border-border shadow-lg text-right">
              <h3 className="text-base font-bold text-foreground mb-4">توزیع نوع رویدادهای اضطراری (۳۰ روز)</h3>
              {dashboardLoading && (
                <p className="text-xs text-muted py-6 text-center">در حال بارگذاری…</p>
              )}
              {!dashboardLoading && typeBreakdown.length === 0 && (
                <p className="text-xs text-muted py-6 text-center">رویدادی برای دسته‌بندی وجود ندارد.</p>
              )}
              {!dashboardLoading && typeBreakdown.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
                {typeBreakdown.map((item, i) => (
                  <div key={item.label} className="p-4 rounded-2xl bg-background border border-border">
                    <span
                      className={`text-2xl font-black tabular-nums ${TYPE_COUNT_COLORS[i % TYPE_COUNT_COLORS.length]} block`}
                    >
                      {formatFaCount(item.count)}
                    </span>
                    <span className="text-[11px] text-muted-2 mt-1 block font-medium">{item.label}</span>
                  </div>
                ))}
              </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* VIEW 2: EMERGENCY EVENTS MONITORING (مانیتورینگ رویدادها) */}
        {/* ============================================================ */}
        {adminActiveTab === 'events' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                  <span>مانیتورینگ رویدادهای اضطراری بلادرنگ</span>
                </h3>
                <p className="text-xs text-muted-2">فهرست کامل پیام‌های SOS، موقعیت‌ها و ضبط‌های مخفی کاربران</p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-muted">تعداد کل: {formatFaCount(events.length)}</span>
              </div>
            </div>

            {/* Events Table */}
            <div className="bg-surface-2 rounded-3xl border border-border overflow-hidden shadow-xl text-right">
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="bg-background text-muted-2 border-b border-border uppercase tracking-wider">
                    <tr>
                      <th className="py-3.5 px-4 font-semibold">نوع رویداد</th>
                      <th className="py-3.5 px-4 font-semibold">کاربر / شماره تماس</th>
                      <th className="py-3.5 px-4 font-semibold">تاریخ و زمان</th>
                      <th className="py-3.5 px-4 font-semibold">وضعیت امداد</th>
                      <th className="py-3.5 px-4 font-semibold text-center">اطلاع‌رسانی</th>
                      <th className="py-3.5 px-4 font-semibold text-center">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {events.map((ev) => (
                      <tr key={ev.id} className="hover:bg-foreground/[0.02] transition-colors">
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border ${
                              ev.type === 'SOS'
                                ? 'bg-red-500/20 text-red-300 border-red-500/30'
                                : ev.type === 'THREAT'
                                ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                                : ev.type === 'AUDIO'
                                ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                                : 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                            }`}
                          >
                            {ev.typeLabelFa || ev.type}
                          </span>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="font-bold text-foreground">{ev.userName}</div>
                          <span className="tabular-nums text-[11px] text-muted" dir="ltr">{formatFaPhone(ev.userPhone)}</span>
                        </td>

                        <td className="py-3.5 px-4 text-muted-2">
                          {ev.timestamp}
                        </td>

                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                              ev.status === 'ACTIVE'
                                ? 'bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse'
                                : ev.status === 'RESOLVED'
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            }`}
                          >
                            {ev.status === 'ACTIVE' ? 'فعال / نیازمند اقدام' : ev.status === 'RESOLVED' ? 'رسیدگی شده' : 'در حال بررسی'}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-center tabular-nums font-bold text-muted-2">
                          {formatFaCount(ev.notifiedContactsCount)}/{formatFaCount(ev.totalContactsCount)}
                        </td>

                        <td className="py-3.5 px-4 text-center">
                          <button
                            onClick={() => setSelectedEventForDetail(ev)}
                            className="px-3 py-1.5 rounded-xl bg-purple-600/30 hover:bg-purple-600 text-purple-200 hover:text-white transition-all text-xs font-medium flex items-center justify-center gap-1 mx-auto"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>جزئیات و نقشه</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* VIEW 3: SPECIALISTS & FREELANCERS (مدیریت متخصصان و وکلا) */}
        {/* ============================================================ */}
        {adminActiveTab === 'specialists' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <Scale className="w-5 h-5 text-purple-400" />
                  <span>تأیید مدارک و مدیریت وکلا</span>
                </h3>
                <p className="text-xs text-muted-2">بررسی پروانه وکالت کانون دادگستری و فعال‌سازی حساب وکیل</p>
              </div>

              {/* Status Filter Tabs */}
              <div className="flex items-center p-1 bg-surface-2 rounded-xl border border-border text-xs">
                <button
                  onClick={() => setSpecialistTabFilter('pending')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                    specialistTabFilter === 'pending'
                      ? 'bg-amber-600 text-foreground font-bold'
                      : 'text-muted hover:text-foreground'
                  }`}
                >
                  در انتظار تأیید ({specialists.filter((s) => s.status === 'pending').length})
                </button>
                <button
                  onClick={() => setSpecialistTabFilter('active')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                    specialistTabFilter === 'active'
                      ? 'bg-emerald-600 text-white font-bold'
                      : 'text-muted hover:text-foreground'
                  }`}
                >
                  وکلای فعال ({specialists.filter((s) => s.status === 'active').length})
                </button>
                <button
                  onClick={() => setSpecialistTabFilter('suspended')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                    specialistTabFilter === 'suspended'
                      ? 'bg-red-600 text-white font-bold'
                      : 'text-muted hover:text-foreground'
                  }`}
                >
                  تعلیق شده ({specialists.filter((s) => s.status === 'suspended').length})
                </button>
              </div>
            </div>

            {/* Specialists Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {specialists
                .filter((s) => s.status === specialistTabFilter)
                .map((sp) => (
                  <div
                    key={sp.id}
                    className="bg-surface-2 rounded-3xl p-5 border border-border text-right shadow-lg flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <UserAvatar
                            name={sp.name}
                            src={sp.avatar}
                            className="w-14 h-14 rounded-2xl border border-purple-500/30"
                          />
                          <div>
                            <h4 className="text-sm font-bold text-foreground">{sp.name}</h4>
                            <p className="text-xs text-muted-2 mt-0.5">{sp.title}</p>
                            <span className="text-[11px] tabular-nums text-purple-300 block mt-1">
                              پروانه: {sp.barLicenseNumber}
                            </span>
                          </div>
                        </div>

                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            sp.status === 'active'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : sp.status === 'pending'
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              : 'bg-red-500/20 text-red-400 border border-red-500/30'
                          }`}
                        >
                          {sp.status === 'active' ? 'فعال و معتبر' : sp.status === 'pending' ? 'در انتظار بررسی' : 'تعلیق شده'}
                        </span>
                      </div>

                      <div className="bg-background rounded-2xl p-3 my-3 border border-border text-xs text-muted-2 space-y-1">
                        <div>تلفن تماس: <span className="tabular-nums text-foreground" dir="ltr">{formatFaPhone(sp.phone)}</span></div>
                        <div>کد ملی: <span className="tabular-nums text-foreground">{toFaDigits(sp.nationalId)}</span></div>
                        <div>تعرفه هر جلسه: <span className="tabular-nums text-emerald-400 font-bold">{formatFaNumber(sp.consultationFee)} تومان</span></div>
                        <div className="min-w-0">
                          فایل ضمیمه:{' '}
                          {sp.licenseDocumentUrl ? (
                            <a
                              href={sp.licenseDocumentUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-400 underline break-all"
                            >
                              {sp.documentName || 'مشاهده مدرک'}
                            </a>
                          ) : (
                            <span className="text-muted-2">مدرکی آپلود نشده</span>
                          )}
                        </div>
                      </div>

                      <p className="text-xs text-muted-2 leading-relaxed mb-3 line-clamp-2">{sp.bio}</p>
                    </div>

                    {/* Actions */}
                    <div className="pt-3 border-t border-border flex items-center gap-2">
                      {sp.status === 'pending' && (
                        <>
                          <button
                            onClick={() => approveSpecialist(sp.id)}
                            className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1 transition-colors"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>تأیید مدارک و فعال‌سازی</span>
                          </button>
                          <button
                            onClick={() => rejectSpecialist(sp.id)}
                            className="py-2 px-3 rounded-xl bg-red-600/30 hover:bg-red-600 text-red-200 hover:text-white text-xs transition-colors"
                          >
                            رد درخواست
                          </button>
                        </>
                      )}

                      {sp.status === 'active' && (
                        <>
                          <button
                            onClick={() => showToast(`پیام به وکیل ${sp.name} ارسال شد`, 'info')}
                            className="flex-1 py-2 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-medium transition-colors"
                          >
                            ارسال پیام مدیریتی
                          </button>
                          <button
                            onClick={() => rejectSpecialist(sp.id)}
                            className="py-2 px-3 rounded-xl bg-red-600/30 hover:bg-red-600 text-red-200 hover:text-white text-xs transition-colors"
                          >
                            تعلیق موقت
                          </button>
                        </>
                      )}

                      {sp.status === 'suspended' && (
                        <button
                          onClick={() => approveSpecialist(sp.id)}
                          className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
                        >
                          فعال‌سازی مجدد حساب
                        </button>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* VIEW 4: FREELANCE PROJECTS (پروژه‌ها و قراردادهای حقوقی) */}
        {/* ============================================================ */}
        {adminActiveTab === 'freelance' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-blue-400" />
                  <span>مدیریت قراردادها و مناقصات حقوقی</span>
                </h3>
                <p className="text-xs text-muted-2">نظارت بر پرونده‌های ارسالی شهروندان و پیشنهادات قیمت وکلا</p>
              </div>

              <div className="bg-surface-2 px-3.5 py-1.5 rounded-xl border border-border text-xs text-emerald-400 font-bold">
                کارمزد پلتفرم: {siteSettings.platformCommissionPercent}٪
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {projects.map((proj) => {
                const projectBids = proposals.filter((p) => p.projectId === proj.id);
                return (
                  <div
                    key={proj.id}
                    className="bg-surface-2 rounded-3xl p-5 border border-border text-right shadow-lg"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300">
                            {proj.category}
                          </span>
                          <span className="text-xs text-muted-2 tabular-nums">{proj.createdAt}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-foreground/5 text-muted-2">
                            وضعیت: {proj.status === 'open' ? 'مناقصه باز' : 'در حال اجرا'}
                          </span>
                        </div>
                        <h4 className="text-base font-bold text-foreground mt-1.5">{proj.title}</h4>
                        <p className="text-xs text-muted mt-1">
                          کارفرما: {proj.clientName}{' '}
                          (<span {...phoneDisplayProps}>{formatFaPhone(proj.clientPhone)}</span>)
                        </p>
                      </div>

                      <div className="bg-background p-3 rounded-2xl border border-border text-left flex-shrink-0">
                        <span className="text-[10px] text-muted block">بودجه تعیین شده:</span>
                        <span className="text-sm font-bold text-emerald-400 tabular-nums">
                          {formatFaNumber(proj.budget)} تومان
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-muted-2 mt-3 leading-relaxed">{proj.description}</p>

                    {/* Proposals overview */}
                    <div className="mt-4 pt-3 border-t border-border">
                      <span className="text-xs text-muted font-medium block mb-2">
                        پیشنهادهای ارسالی وکلا ({formatFaCount(projectBids.length)}):
                      </span>

                      <div className="space-y-2">
                        {projectBids.map((b) => (
                          <div
                            key={b.id}
                            className="bg-background p-3 rounded-xl border border-border flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="flex items-center gap-2.5">
                              <UserAvatar
                                name={b.specialistName}
                                src={b.specialistAvatar}
                                className="w-8 h-8 rounded-lg"
                              />
                              <div>
                                <span className="text-foreground font-bold">{b.specialistName}</span>
                                <span className="text-muted text-[11px] mr-2">«{b.coverLetter.substring(0, 45)}...»</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              <span className="text-emerald-400 tabular-nums font-bold">
                                {formatFaNumber(b.price)} تومان
                              </span>
                              <span className="text-[10px] px-2 py-0.5 rounded bg-foreground/10 text-muted-2">
                                {b.status === 'accepted' ? 'پذیرفته شده' : 'در انتظار'}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* VIEW 5: USERS DIRECTORY (مدیریت کاربران) */}
        {/* ============================================================ */}
        {adminActiveTab === 'users' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-400" />
                  <span>مدیریت کاربران و شهروندان</span>
                </h3>
                <p className="text-xs text-muted-2">
                  جستجو و اعطای نقش؛ ثبت‌نام عمومی فقط شهروند/وکیل است و نقش مدیر از اینجا داده می‌شود
                </p>
              </div>

              {/* Search input (matching screenshot 6) */}
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-muted absolute right-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="جستجو بر اساس شماره تلفن یا نام..."
                  className="w-full bg-surface-2 border border-border rounded-xl pr-9 pl-3 py-2 text-xs text-foreground placeholder:text-muted focus:outline-none focus:border-purple-400"
                />
              </div>
            </div>

            {/* Users Table */}
            <div className="bg-surface-2 rounded-3xl border border-border overflow-hidden shadow-xl text-right">
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="bg-background text-muted-2 border-b border-border">
                    <tr>
                      <th className="py-3.5 px-4 font-semibold">شماره تلفن</th>
                      <th className="py-3.5 px-4 font-semibold">نام کاربر</th>
                      <th className="py-3.5 px-4 font-semibold">تاریخ ثبت‌نام</th>
                      <th className="py-3.5 px-4 font-semibold text-center">مخاطبین امن</th>
                      <th className="py-3.5 px-4 font-semibold text-center">رویدادها</th>
                      <th className="py-3.5 px-4 font-semibold text-center">نقش</th>
                      <th className="py-3.5 px-4 font-semibold text-center">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {users
                      .filter(
                        (u) =>
                          u.phone.includes(userSearch) ||
                          u.name.includes(userSearch)
                      )
                      .map((u) => (
                        <tr key={u.id} className="hover:bg-foreground/[0.02] transition-colors">
                          <td className="py-3.5 px-4 tabular-nums font-bold text-foreground" dir="ltr">
                            {formatFaPhone(u.phone)}
                          </td>
                          <td className="py-3.5 px-4 font-medium text-slate-200">
                            {u.name}
                          </td>
                          <td className="py-3.5 px-4 text-muted">
                            {u.createdAt}
                          </td>
                          <td className="py-3.5 px-4 text-center tabular-nums font-bold text-blue-400">
                            {formatFaCount(u.emergencyContactsCount || 1)}
                          </td>
                          <td className="py-3.5 px-4 text-center tabular-nums font-bold text-red-400">
                            {formatFaCount(u.eventsCount || 0)}
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <select
                              value={u.role}
                              onChange={(e) =>
                                updateUserRole(u.id, e.target.value as 'citizen' | 'lawyer' | 'admin')
                              }
                              className={`px-2 py-1.5 rounded-lg text-[10px] font-bold bg-background border focus:outline-none ${
                                u.role === 'admin'
                                  ? 'text-purple-300 border-purple-500/40'
                                  : u.role === 'lawyer'
                                  ? 'text-blue-300 border-blue-500/40'
                                  : 'text-muted-2 border-border'
                              }`}
                              title="تغییر نقش کاربر"
                            >
                              <option value="citizen">شهروند</option>
                              <option value="lawyer">وکیل</option>
                              <option value="admin">مدیر / همکار</option>
                            </select>
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <button
                              onClick={() => {
                                setSelectedUserDetail(u);
                                showToast(`نمایش سوابق کاربر ${u.phone}`, 'info');
                              }}
                              className="px-2.5 py-1 rounded-lg bg-foreground/5 hover:bg-foreground/10 text-muted-2 hover:text-foreground transition-colors"
                            >
                              جزئیات
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* VIEW 6: BLOG & EDUCATION (مدیریت وبلاگ و آموزش) */}
        {/* ============================================================ */}
        {adminActiveTab === 'blog' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <FileText className="w-5 h-5 text-purple-400" />
                  <span>مدیریت مقالات، وبلاگ و آموزش‌های ایمنی بانوان</span>
                </h3>
                <p className="text-xs text-muted-2">تولید محتوای آموزشی در خصوص حقوق خانواده، ماده ۶۱۹ و حمایت‌های اجتماعی</p>
              </div>

              <button
                onClick={() => setShowAddArticleModal(true)}
                className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-lg shadow-purple-900/30"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن مقاله جدید</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {blogPosts.map((post) => (
                <div
                  key={post.id}
                  className="bg-surface-2 rounded-3xl overflow-hidden border border-border text-right shadow-lg flex flex-col justify-between"
                >
                  {post.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={post.coverImage}
                      alt=""
                      className="h-32 w-full object-cover border-b border-border"
                    />
                  ) : null}
                  <div className="p-5 flex flex-col flex-1 justify-between">
                  <div>
                    <div className="flex items-center justify-between text-xs text-muted-2 mb-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300">
                        {post.category}
                      </span>
                      <span>{post.date} · {post.readTime}</span>
                    </div>

                    <h4 className="text-base font-bold text-foreground">{post.title}</h4>
                    <p className="text-xs text-muted-2 mt-2 leading-relaxed">{post.summary}</p>
                    {post.slug ? (
                      <a
                        href={`/blog/${post.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] text-purple-300 mt-2 inline-block"
                      >
                        /blog/{post.slug}
                      </a>
                    ) : null}
                  </div>

                  <div className="pt-4 mt-4 border-t border-border flex items-center justify-between text-xs text-muted-2">
                    <span>نویسنده: <strong className="text-foreground">{post.author}</strong></span>
                    <button
                      onClick={() => deleteBlogPost(post.id)}
                      className="p-1.5 text-muted hover:text-red-400 rounded-lg transition-colors"
                      title="حذف مقاله"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* VIEW 7: SITE SETTINGS (تنظیمات سامانه - matching screenshot 5) */}
        {/* ============================================================ */}
        {adminActiveTab === 'settings' && (
          <div className="max-w-2xl mx-auto space-y-4">
            <div>
              <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                <Settings className="w-5 h-5 text-purple-400" />
                <span>تنظیمات سامانه و خطوط اضطراری</span>
              </h3>
              <p className="text-xs text-muted-2">مدیریت شماره‌های تماس، درگاه پیامک و متن‌های صفحه اصلی</p>
            </div>

            <form onSubmit={handleSaveSettings} className="bg-surface-2 rounded-3xl p-6 border border-border space-y-4 text-right shadow-xl">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-2 block mb-1 font-medium">شماره تماس اضطراری (E.164/local):</label>
                  <input
                    type="text"
                    value={settingsForm.emergencyPhone}
                    onChange={(e) => setSettingsForm({ ...settingsForm, emergencyPhone: e.target.value })}
                    dir="ltr"
                    className="w-full bg-background border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-purple-400 tabular-nums text-left"
                  />
                </div>

                <div>
                  <label className="text-xs text-muted-2 block mb-1 font-medium">نمایش شماره تماس:</label>
                  <input
                    type="text"
                    value={settingsForm.displayPhone}
                    onChange={(e) => setSettingsForm({ ...settingsForm, displayPhone: e.target.value })}
                    className="w-full bg-background border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-purple-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-muted-2 block mb-1 font-medium">عنوان درباره ما:</label>
                <input
                  type="text"
                  value={settingsForm.aboutTitle}
                  onChange={(e) => setSettingsForm({ ...settingsForm, aboutTitle: e.target.value })}
                  className="w-full bg-background border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-purple-400"
                />
              </div>

              <div>
                <label className="text-xs text-muted-2 block mb-1 font-medium">متن درباره ما:</label>
                <textarea
                  value={settingsForm.aboutContent}
                  onChange={(e) => setSettingsForm({ ...settingsForm, aboutContent: e.target.value })}
                  rows={3}
                  className="w-full bg-background border border-border rounded-xl p-3 text-xs text-foreground focus:outline-none focus:border-purple-400 leading-relaxed"
                />
              </div>

              <div>
                <label className="text-xs text-muted-2 block mb-1 font-medium">عنوان تماس با ما:</label>
                <input
                  type="text"
                  value={settingsForm.contactTitle}
                  onChange={(e) => setSettingsForm({ ...settingsForm, contactTitle: e.target.value })}
                  className="w-full bg-background border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-purple-400"
                />
              </div>

              <div>
                <label className="text-xs text-muted-2 block mb-1 font-medium">متن تماس با ما:</label>
                <textarea
                  value={settingsForm.contactContent}
                  onChange={(e) => setSettingsForm({ ...settingsForm, contactContent: e.target.value })}
                  rows={2}
                  className="w-full bg-background border border-border rounded-xl p-3 text-xs text-foreground focus:outline-none focus:border-purple-400 leading-relaxed"
                />
              </div>

              <div>
                <label className="text-xs text-muted-2 block mb-1 font-medium">شعار فوتر:</label>
                <input
                  type="text"
                  value={settingsForm.footerSlogan}
                  onChange={(e) => setSettingsForm({ ...settingsForm, footerSlogan: e.target.value })}
                  className="w-full bg-background border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-purple-400"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition-colors shadow-lg shadow-purple-900/40"
                >
                  ذخیره تنظیمات سایت
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Event Detail Modal (Triage, Audio, Map) */}
      {selectedEventForDetail && (
        <div className="fixed inset-0 z-50 bg-overlay backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-surface-2 rounded-3xl p-6 max-w-lg w-full border border-purple-500/30 text-right animate-in fade-in zoom-in-95 my-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-1 rounded-xl text-xs font-bold ${
                    selectedEventForDetail.type === 'SOS'
                      ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                      : 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                  }`}
                >
                  {selectedEventForDetail.typeLabelFa}
                </span>
                <span className="text-xs text-muted tabular-nums">{selectedEventForDetail.timestampFull}</span>
              </div>
              <button
                onClick={() => setSelectedEventForDetail(null)}
                className="text-muted hover:text-foreground p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              {/* User Caller Info */}
              <div className="bg-background p-4 rounded-2xl border border-border">
                <span className="text-xs text-muted block mb-1">اطلاعات فرستنده هشدار:</span>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-foreground">{selectedEventForDetail.userName}</span>
                  <span className="tabular-nums text-sm text-purple-400" dir="ltr">
                    {formatFaPhone(selectedEventForDetail.userPhone)}
                  </span>
                </div>
              </div>

              {/* Location Coordinates */}
              <div className="bg-background p-4 rounded-2xl border border-border">
                <div className="flex items-center gap-2 text-xs text-muted mb-1">
                  <MapPin className="w-4 h-4 text-emerald-400" />
                  <span>موقعیت مکانی مخابره شده:</span>
                </div>
                <p className="text-xs font-medium text-foreground">{selectedEventForDetail.location.address}</p>
                <div className="text-[11px] tabular-nums text-muted mt-1" dir="ltr">
                  LAT: {toFaDigits(selectedEventForDetail.location.lat.toFixed(4))}, LNG: {toFaDigits(selectedEventForDetail.location.lng.toFixed(4))}
                </div>
              </div>

              {/* Audio Playback Simulation (if audio event) */}
              {selectedEventForDetail.audioUrl && (
                <div className="bg-background p-4 rounded-2xl border border-border">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-muted flex items-center gap-1.5">
                      <Volume2 className="w-4 h-4 text-purple-400" />
                      <span>صوت ضبط شده محیط:</span>
                    </span>
                    {selectedEventForDetail.audioDuration ? (
                      <span className="text-xs tabular-nums text-muted">
                        {toFaDigits(selectedEventForDetail.audioDuration)}
                      </span>
                    ) : null}
                  </div>
                  <audio
                    controls
                    preload="metadata"
                    src={selectedEventForDetail.audioUrl}
                    className="w-full rounded-xl"
                  />
                </div>
              )}

              {/* Triage Status Actions */}
              <div className="pt-2">
                <span className="text-xs text-muted block mb-2 font-medium">تغییر وضعیت رویداد:</span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => {
                      updateEventStatus(selectedEventForDetail.id, 'RESOLVED');
                      setSelectedEventForDetail(null);
                    }}
                    className="py-2.5 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors"
                  >
                    امدادرسانی شد
                  </button>
                  <button
                    onClick={() => {
                      updateEventStatus(selectedEventForDetail.id, 'INVESTIGATING');
                      setSelectedEventForDetail(null);
                    }}
                    className="py-2.5 px-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-foreground font-bold text-xs transition-colors"
                  >
                    در حال پیگیری
                  </button>
                  <button
                    onClick={() => {
                      updateEventStatus(selectedEventForDetail.id, 'FALSE_ALARM');
                      setSelectedEventForDetail(null);
                    }}
                    className="py-2.5 px-2 rounded-xl bg-surface-2 hover:bg-surface-2 text-muted-2 text-xs transition-colors"
                  >
                    هشدار اشتباه
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Article Modal */}
      {showAddArticleModal && (
        <div className="fixed inset-0 z-50 bg-overlay backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-surface-2 rounded-3xl p-6 max-w-lg w-full border border-purple-500/30 text-right animate-in fade-in zoom-in-95 my-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                <Plus className="w-5 h-5 text-purple-400" />
                <span>انتشار مقاله حقوقی و ایمنی جدید</span>
              </h3>
              <button
                onClick={() => setShowAddArticleModal(false)}
                className="text-muted hover:text-foreground p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddArticle} className="space-y-3.5">
              <div>
                <label className="text-xs text-muted-2 block mb-1 font-medium">عنوان مقاله:</label>
                <input
                  type="text"
                  value={artTitle}
                  onChange={(e) => setArtTitle(e.target.value)}
                  placeholder="مثال: نحوه پیگیری مزاحمت‌های پیامکی در پلیس فتا..."
                  className="w-full bg-background border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-purple-400"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-2 block mb-1 font-medium">دسته‌بندی:</label>
                  <select
                    value={artCategory}
                    onChange={(e) => setArtCategory(e.target.value)}
                    className="w-full bg-background border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-purple-400"
                  >
                    <option value="حقوق کیفری بانوان">حقوق کیفری بانوان</option>
                    <option value="حمایت اجتماعی و سلامت روان">حمایت اجتماعی و سلامت روان</option>
                    <option value="قراردادها و قوانین کار">قراردادها و قوانین کار</option>
                    <option value="دعاوی خانواده و حضانت">دعاوی خانواده و حضانت</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-muted-2 block mb-1 font-medium">نام نویسنده:</label>
                  <input
                    type="text"
                    value={artAuthor}
                    onChange={(e) => setArtAuthor(e.target.value)}
                    className="w-full bg-background border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-purple-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-muted-2 block mb-1 font-medium">خلاصه کوتاه:</label>
                <input
                  type="text"
                  value={artSummary}
                  onChange={(e) => setArtSummary(e.target.value)}
                  placeholder="یک یا دو جمله برای پیش‌نمایش در کارت..."
                  className="w-full bg-background border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-purple-400"
                />
              </div>

              <div>
                <label className="text-xs text-muted-2 block mb-1 font-medium">نامک (slug) — اختیاری:</label>
                <input
                  type="text"
                  value={artSlug}
                  onChange={(e) => setArtSlug(e.target.value)}
                  placeholder="مثال: peigiri-mozahmat-fata"
                  dir="ltr"
                  className="w-full bg-background border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-purple-400 text-left"
                />
              </div>

              <div>
                <label className="text-xs text-muted-2 block mb-1 font-medium">تصویر شاخص:</label>
                <input
                  type="file"
                  accept="image/*"
                  disabled={artCoverUploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    handleArtCoverChange(file);
                  }}
                  className="w-full text-xs text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-purple-600 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white"
                />
                {artCoverUploading && (
                  <p className="text-[10px] text-muted mt-1">در حال آپلود…</p>
                )}
                {artCoverImage && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={artCoverImage}
                    alt="کاور"
                    className="mt-2 h-24 w-full rounded-xl object-cover border border-border"
                  />
                )}
              </div>

              <div>
                <label className="text-xs text-muted-2 block mb-1 font-medium">عنوان SEO (meta title):</label>
                <input
                  type="text"
                  value={artMetaTitle}
                  onChange={(e) => setArtMetaTitle(e.target.value)}
                  placeholder="پیش‌فرض: عنوان مقاله"
                  className="w-full bg-background border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-purple-400"
                />
              </div>

              <div>
                <label className="text-xs text-muted-2 block mb-1 font-medium">توضیح SEO (meta description):</label>
                <textarea
                  value={artMetaDescription}
                  onChange={(e) => setArtMetaDescription(e.target.value)}
                  placeholder="۱۵۰–۱۶۰ کاراکتر برای موتور جستجو و هوش مصنوعی"
                  rows={2}
                  className="w-full bg-background border border-border rounded-xl p-3 text-xs text-foreground focus:outline-none focus:border-purple-400 leading-relaxed"
                />
              </div>

              <div>
                <label className="text-xs text-muted-2 block mb-1 font-medium">متن کامل مقاله:</label>
                <textarea
                  value={artContent}
                  onChange={(e) => setArtContent(e.target.value)}
                  placeholder="محتوای آموزشی، مواد قانونی، راهکارهای عملی..."
                  rows={5}
                  className="w-full bg-background border border-border rounded-xl p-3 text-xs text-foreground focus:outline-none focus:border-purple-400 leading-relaxed"
                  required
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition-colors shadow-lg shadow-purple-900/40"
                >
                  انتشار مقاله در وبلاگ
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddArticleModal(false)}
                  className="px-4 py-3 bg-surface-2 hover:bg-surface-2 text-muted-2 rounded-xl text-xs transition-colors"
                >
                  انصراف
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
