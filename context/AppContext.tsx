'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  User,
  UserRole,
  TrustedContact,
  EmergencyEvent,
  Specialist,
  FreelanceProject,
  Proposal,
  BlogPost,
  SiteSettings,
  EventType,
  EventStatus,
  ConsultationSession,
  WalletTransaction,
} from '@/types';
import type { ApiAuthUser } from '@/lib/auth/user-map';
import { apiUserToContextUser } from '@/lib/auth/user-map';
import { sendEmergencySos } from '@/lib/emergency/clientActions';
import {
  createTrustedContactApi,
  deleteTrustedContactApi,
  fetchTrustedContactsApi,
  toggleTrustedContactSosApi,
  updateTrustedContactApi,
  type UpdateTrustedContactPayload,
} from '@/lib/trusted-contacts/client';
import { defaultSiteSettings } from '@/lib/settings/defaults';
import {
  createAdminBlogPost,
  deleteAdminBlogPost,
  fetchAdminBlogPosts,
  fetchAdminConsultants,
  fetchAdminEvents,
  fetchAdminUsers,
  fetchBlogPosts,
  fetchConsultants,
  fetchPublicSettings,
  patchAdminConsultant,
  patchAdminEvent,
  patchAdminSettings,
  patchAdminUser,
} from '@/lib/platform/client';
import {
  acceptProposalApi,
  createFreelanceProjectApi,
  createProposalApi,
  fetchFreelanceProjects,
  fetchFreelanceProposals,
  fetchNotificationsApi,
  fetchSecuritySettingsApi,
  fetchWalletTransactions,
  markNotificationsReadApi,
  patchSecuritySettingsApi,
  requestPayoutApi,
} from '@/lib/part3/client';
import {
  initialUsers,
  initialTrustedContacts,
  initialProjects,
  initialProposals,
  initialConsultationSessions,
  initialWalletTransactions,
} from '@/data/mockData';

export type SosPhase = 'idle' | 'holding' | 'dispatched';

interface ToastState {
  id: number;
  message: string;
  type: 'success' | 'danger' | 'info';
}

interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'sos' | 'proposal' | 'security' | 'system';
}

interface AppContextType {
  currentUser: User;
  setCurrentUser: (user: User) => void;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  /** URL-driven role sync (no toast); used by RouteSync */
  syncRoleFromRoute: (role: UserRole) => void;
  activeTab: 'home' | 'safety' | 'services' | 'cases' | 'profile';
  setActiveTab: (tab: 'home' | 'safety' | 'services' | 'cases' | 'profile') => void;
  adminActiveTab: 'dashboard' | 'events' | 'specialists' | 'freelance' | 'users' | 'blog' | 'settings';
  setAdminActiveTab: (tab: 'dashboard' | 'events' | 'specialists' | 'freelance' | 'users' | 'blog' | 'settings') => void;
  
  // Lawyer App State
  lawyerActiveTab: 'cases' | 'contracts' | 'consultations' | 'wallet' | 'profile';
  setLawyerActiveTab: (tab: 'cases' | 'contracts' | 'consultations' | 'wallet' | 'profile') => void;
  consultations: ConsultationSession[];
  completeConsultation: (id: string) => void;
  walletTransactions: WalletTransaction[];
  requestPayout: (amount: number, iban: string) => void;
  lawyerAvailability: boolean;
  toggleLawyerAvailability: () => void;
  uploadCaseDocument: (projectId: string, fileName: string) => void;

  // Emergency & Safety toggles
  sosPhase: SosPhase;
  isSOSActive: boolean;
  setIsSOSActive: (val: boolean) => void;
  beginSOSHold: () => void;
  cancelSOSHold: () => void;
  commitSOS: () => void;
  triggerSOS: () => void;
  cancelSOS: () => void;
  sosConfirmSheetOpen: boolean;
  setSosConfirmSheetOpen: (val: boolean) => void;
  dismissSosConfirmSheet: () => void;
  silentSOS: boolean;
  setSilentSOS: (val: boolean) => void;
  autoRecordAudioOnSOS: boolean;
  setAutoRecordAudioOnSOS: (val: boolean) => void;
  isRecordingSecretAudio: boolean;
  toggleSecretAudio: () => void;
  isLiveLocationActive: boolean;
  toggleLiveLocation: () => void;
  isCarDangerActive: boolean;
  toggleCarDanger: () => void;
  reportCarDanger: (mode: 'accident' | 'threat') => void;
  isShakeSensorActive: boolean;
  toggleShakeSensor: () => void;
  safetyScore: number;
  
  // Data State
  events: EmergencyEvent[];
  addEmergencyEvent: (type: EventType, labelFa: string, details?: string, severity?: 'critical' | 'high' | 'medium') => void;
  updateEventStatus: (id: string, status: EventStatus) => void;
  
  specialists: Specialist[];
  approveSpecialist: (id: string) => void;
  rejectSpecialist: (id: string) => void;
  registerSpecialist: (data: Partial<Specialist>) => void;
  updateLawyerProfile: (data: Partial<Specialist>) => void;
  
  users: User[];
  addUser: (user: User) => void;
  updateUserRole: (userId: string, role: UserRole) => void;
  isAuthenticated: boolean;
  setIsAuthenticated: (val: boolean) => void;
  /** false until GET /api/auth/me finishes on mount (avoid mock user overwriting session). */
  authHydrated: boolean;
  completeAuthHydration: () => void;
  applySessionFromApi: (user: ApiAuthUser) => void;
  applyGuestDemoState: () => void;
  clearSession: () => void;
  updateCurrentUserProfile: (name: string, phone: string, nationalId?: string) => void;
  trustedContacts: TrustedContact[];
  addTrustedContact: (contact: Omit<TrustedContact, 'id'>) => void;
  updateTrustedContact: (id: string, patch: UpdateTrustedContactPayload) => void;
  deleteTrustedContact: (id: string) => void;
  toggleContactSOS: (id: string) => void;
  
  projects: FreelanceProject[];
  addProject: (proj: Omit<FreelanceProject, 'id' | 'createdAt' | 'proposalsCount'>) => void;
  
  proposals: Proposal[];
  addProposal: (prop: Omit<Proposal, 'id' | 'createdAt' | 'status'>) => void;
  acceptProposal: (proposalId: string) => void;
  
  blogPosts: BlogPost[];
  addBlogPost: (post: Omit<BlogPost, 'id' | 'views'>) => void;
  updateBlogPost: (id: string, post: Partial<BlogPost>) => void;
  deleteBlogPost: (id: string) => void;
  
  siteSettings: SiteSettings;
  updateSiteSettings: (settings: Partial<SiteSettings>) => void;
  
  newProjectModalOpen: boolean;
  setNewProjectModalOpen: (val: boolean) => void;
  
  selectedLawyerForBooking: Specialist | null;
  setSelectedLawyerForBooking: (lawyer: Specialist | null) => void;
  
  // Sub-menu modals for full interactivity
  personalInfoModalOpen: boolean;
  setPersonalInfoModalOpen: (val: boolean) => void;
  securitySettingsModalOpen: boolean;
  setSecuritySettingsModalOpen: (val: boolean) => void;
  activityHistoryModalOpen: boolean;
  setActivityHistoryModalOpen: (val: boolean) => void;
  helpSupportModalOpen: boolean;
  setHelpSupportModalOpen: (val: boolean) => void;
  virtualCompanionModalOpen: boolean;
  setVirtualCompanionModalOpen: (val: boolean) => void;
  serviceDetailModalOpen: boolean;
  setServiceDetailModalOpen: (val: boolean) => void;
  selectedServiceCategory: string | null;
  setSelectedServiceCategory: (cat: string | null) => void;
  notificationsDrawerOpen: boolean;
  setNotificationsDrawerOpen: (val: boolean) => void;
  notifications: AppNotification[];
  markNotificationsAsRead: () => void;
  saveSecuritySettings: (patch: {
    silentSos?: boolean;
    autoRecordAudioOnSos?: boolean;
    shakeSensorEnabled?: boolean;
    pinLockEnabled?: boolean;
  }) => void;

  viewDeviceFrame: boolean;
  setViewDeviceFrame: (val: boolean) => void;
  
  toasts: ToastState[];
  showToast: (message: string, type?: 'success' | 'danger' | 'info') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [currentUser, setCurrentUser] = useState<User>({
    id: 'pending',
    name: '',
    phone: '',
    role: 'citizen',
    createdAt: '',
  });
  const [currentRole, setCurrentRole] = useState<UserRole>('citizen');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authHydrated, setAuthHydrated] = useState(false);

  const completeAuthHydration = useCallback(() => {
    setAuthHydrated(true);
  }, []);
  
  const [activeTab, setActiveTab] = useState<'home' | 'safety' | 'services' | 'cases' | 'profile'>('home');
  const [adminActiveTab, setAdminActiveTab] = useState<'dashboard' | 'events' | 'specialists' | 'freelance' | 'users' | 'blog' | 'settings'>('dashboard');

  // Lawyer App State
  const [lawyerActiveTab, setLawyerActiveTab] = useState<'cases' | 'contracts' | 'consultations' | 'wallet' | 'profile'>('cases');
  const [consultations, setConsultations] = useState<ConsultationSession[]>(initialConsultationSessions);
  const [walletTransactions, setWalletTransactions] = useState<WalletTransaction[]>(initialWalletTransactions);
  const [lawyerAvailability, setLawyerAvailability] = useState<boolean>(true);
  
  const [sosPhase, setSosPhase] = useState<SosPhase>('idle');
  const [isSOSActive, setIsSOSActive] = useState<boolean>(false);
  const [sosConfirmSheetOpen, setSosConfirmSheetOpen] = useState<boolean>(false);
  const [silentSOS, setSilentSOS] = useState<boolean>(false);
  const [autoRecordAudioOnSOS, setAutoRecordAudioOnSOS] = useState<boolean>(true);
  const [isRecordingSecretAudio, setIsRecordingSecretAudio] = useState<boolean>(false);
  const [isLiveLocationActive, setIsLiveLocationActive] = useState<boolean>(true);
  const [isCarDangerActive, setIsCarDangerActive] = useState<boolean>(false);
  const [isShakeSensorActive, setIsShakeSensorActive] = useState<boolean>(false);
  const [safetyScore] = useState<number>(87);
  
  const [events, setEvents] = useState<EmergencyEvent[]>([]);
  const [specialists, setSpecialists] = useState<Specialist[]>([]);
  const [trustedContacts, setTrustedContacts] = useState<TrustedContact[]>([]);
  const [projects, setProjects] = useState<FreelanceProject[]>(initialProjects);
  const [proposals, setProposals] = useState<Proposal[]>(initialProposals);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(defaultSiteSettings);
  
  const refreshAdminPlatform = useCallback(() => {
    void fetchAdminEvents()
      .then(setEvents)
      .catch(() => {});
    void fetchAdminUsers()
      .then(setUsers)
      .catch(() => {});
    void fetchAdminConsultants()
      .then(setSpecialists)
      .catch(() => {});
    void fetchAdminBlogPosts()
      .then(setBlogPosts)
      .catch(() => {});
  }, []);

  useEffect(() => {
    void fetchPublicSettings()
      .then(setSiteSettings)
      .catch(() => {});
    void fetchConsultants()
      .then(setSpecialists)
      .catch(() => {});
    void fetchBlogPosts()
      .then(setBlogPosts)
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!authHydrated || !isAuthenticated || currentUser.role !== 'admin') return;
    refreshAdminPlatform();
  }, [authHydrated, isAuthenticated, currentUser.role, refreshAdminPlatform]);

  const [newProjectModalOpen, setNewProjectModalOpen] = useState(false);
  const [selectedLawyerForBooking, setSelectedLawyerForBooking] = useState<Specialist | null>(null);

  // Sub-menu modals state
  const [personalInfoModalOpen, setPersonalInfoModalOpen] = useState(false);
  const [securitySettingsModalOpen, setSecuritySettingsModalOpen] = useState(false);
  const [activityHistoryModalOpen, setActivityHistoryModalOpen] = useState(false);
  const [helpSupportModalOpen, setHelpSupportModalOpen] = useState(false);
  const [virtualCompanionModalOpen, setVirtualCompanionModalOpen] = useState(false);
  const [serviceDetailModalOpen, setServiceDetailModalOpen] = useState(false);
  const [selectedServiceCategory, setSelectedServiceCategory] = useState<string | null>(null);
  const [notificationsDrawerOpen, setNotificationsDrawerOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  
  const [viewDeviceFrame, setViewDeviceFrame] = useState(false);
  const [toasts, setToasts] = useState<ToastState[]>([]);

  const markNotificationsAsRead = () => {
    if (isAuthenticated) {
      void markNotificationsReadApi()
        .then((list) => setNotifications(list))
        .catch((err: Error) => showToast(err.message, 'danger'));
      return;
    }
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const saveSecuritySettings = (patch: {
    silentSos?: boolean;
    autoRecordAudioOnSos?: boolean;
    shakeSensorEnabled?: boolean;
    pinLockEnabled?: boolean;
  }) => {
    if (patch.silentSos !== undefined) setSilentSOS(patch.silentSos);
    if (patch.autoRecordAudioOnSos !== undefined) setAutoRecordAudioOnSOS(patch.autoRecordAudioOnSos);
    if (patch.shakeSensorEnabled !== undefined) setIsShakeSensorActive(patch.shakeSensorEnabled);

    if (isAuthenticated) {
      void patchSecuritySettingsApi(patch)
        .then((s) => {
          setSilentSOS(s.silentSos);
          setAutoRecordAudioOnSOS(s.autoRecordAudioOnSos);
          setIsShakeSensorActive(s.shakeSensorEnabled);
          showToast('تنظیمات امنیتی ذخیره شد', 'success');
        })
        .catch((err: Error) => showToast(err.message, 'danger'));
      return;
    }
    showToast('تنظیمات امنیتی ذخیره شد', 'success');
  };

  const loadAuthenticatedPlatformData = useCallback(() => {
    void fetchFreelanceProjects()
      .then((list) => {
        if (list.length > 0) setProjects(list);
      })
      .catch(() => {});
    void fetchFreelanceProposals()
      .then(setProposals)
      .catch(() => {});
    void fetchWalletTransactions()
      .then((tx) => {
        if (tx.length > 0) setWalletTransactions(tx);
      })
      .catch(() => {});
    void fetchNotificationsApi()
      .then(setNotifications)
      .catch(() => {});
    void fetchSecuritySettingsApi()
      .then((s) => {
        setSilentSOS(s.silentSos);
        setAutoRecordAudioOnSOS(s.autoRecordAudioOnSos);
        setIsShakeSensorActive(s.shakeSensorEnabled);
      })
      .catch(() => {});
  }, []);

  const completeConsultation = (id: string) => {
    setConsultations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: 'completed' } : c))
    );
    showToast('جلسه مشاوره به عنوان تکمیل شده ثبت شد', 'success');
  };

  const requestPayout = (amount: number, iban: string) => {
    if (isAuthenticated && currentRole === 'lawyer') {
      void requestPayoutApi(amount, iban)
        .then((tx) => {
          setWalletTransactions((prev) => [tx, ...prev]);
          showToast(
            `درخواست تسویه به مبلغ ${amount.toLocaleString('fa-IR')} تومان ثبت شد`,
            'success',
          );
        })
        .catch((err: Error) => showToast(err.message, 'danger'));
      return;
    }
    const newTx: WalletTransaction = {
      id: `tx-${Date.now()}`,
      amount,
      type: 'payout',
      title: `درخواست تسویه به شبا ${iban.slice(0, 10)}...`,
      date: 'لحظاتی پیش',
      status: 'pending',
    };
    setWalletTransactions((prev) => [newTx, ...prev]);
    showToast(`درخواست تسویه به مبلغ ${amount.toLocaleString('fa-IR')} تومان ثبت شد و تا ۲۴ ساعت آینده واریز می‌شود`, 'success');
  };

  const toggleLawyerAvailability = () => {
    setLawyerAvailability((prev) => {
      const next = !prev;
      showToast(next ? 'وضعیت شما فعال شد و آماده قبول پرونده هستید' : 'وضعیت شما به غیرفعال تغییر یافت', 'info');
      return next;
    });
  };

  const uploadCaseDocument = (projectId: string, fileName: string) => {
    showToast(`فایل «${fileName}» با موفقیت برای پرونده بارگذاری شد`, 'success');
  };

  const updateLawyerProfile = (data: Partial<Specialist>) => {
    setSpecialists((prev) =>
      prev.map((sp) => (sp.id === 'sp-1' ? { ...sp, ...data } : sp))
    );
    showToast('اطلاعات پروفایل و پروانه وکالت به‌روزرسانی شد', 'success');
  };

  const updateCurrentUserProfile = (name: string, phone: string, nationalId?: string) => {
    setCurrentUser((prev) => ({
      ...prev,
      name,
      phone,
      nationalId,
    }));
    showToast('اطلاعات کاربری با موفقیت ویرایش شد', 'success');
  };

  const addUser = (user: User) => {
    setUsers((prev) => {
      if (prev.some((u) => u.phone === user.phone || u.id === user.id)) {
        return prev.map((u) => (u.phone === user.phone || u.id === user.id ? { ...u, ...user } : u));
      }
      return [user, ...prev];
    });
  };

  const updateUserRole = (userId: string, role: UserRole) => {
    if (isAuthenticated && currentUser.role === 'admin') {
      void patchAdminUser(userId, role)
        .then((u) => {
          setUsers((prev) => prev.map((x) => (x.id === userId ? { ...x, ...u } : x)));
          setCurrentUser((prev) => (prev.id === userId ? { ...prev, role: u.role } : prev));
          const label = role === 'admin' ? 'مدیر' : role === 'lawyer' ? 'وکیل فریلنسر' : 'شهروند';
          showToast(`نقش کاربر به «${label}» تغییر کرد`, 'success');
        })
        .catch((err: Error) => showToast(err.message, 'danger'));
      return;
    }
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
    setCurrentUser((prev) => (prev.id === userId ? { ...prev, role } : prev));
    const label = role === 'admin' ? 'مدیر' : role === 'lawyer' ? 'وکیل فریلنسر' : 'شهروند';
    showToast(`نقش کاربر به «${label}» تغییر کرد`, 'success');
  };

  const showToast = (message: string, type: 'success' | 'danger' | 'info' = 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const beginSOSHold = () => {
    if (sosPhase === 'dispatched') return;
    setSosPhase('holding');
  };

  const cancelSOSHold = () => {
    if (sosPhase === 'holding') {
      setSosPhase('idle');
    }
  };

  const finishSosDispatch = (
    meta?: { eventId?: string; notified?: number; total?: number },
  ) => {
    setSosPhase('dispatched');
    setIsSOSActive(true);
    addEmergencyEvent(
      'SOS',
      'هشدار اضطراری (SOS)',
      'دکمه اضطراری سرخ توسط کاربر فشرده شد',
      'critical',
      meta,
    );
    if (!silentSOS) {
      showToast('هشدار اضطراری فعال شد! پیامک به مخاطبین امن در حال ارسال است', 'danger');
    } else {
      showToast('هشدار بی‌صدا ارسال شد؛ مخاطبین امن مطلع شدند', 'info');
    }
    if (autoRecordAudioOnSOS && !isRecordingSecretAudio) {
      setIsRecordingSecretAudio(true);
      addEmergencyEvent(
        'AUDIO',
        'ضبط مخفی صدا',
        'شروع خودکار ضبط صوت پس از فعال‌سازی SOS',
        'high',
      );
    }
    setSosConfirmSheetOpen(true);
  };

  const commitSOS = () => {
    if (sosPhase === 'dispatched') return;

    if (isAuthenticated) {
      void sendEmergencySos()
        .then((res) => {
          finishSosDispatch({
            eventId: res.eventId,
            notified: res.notificationsSent,
            total: res.notificationsTotal,
          });
        })
        .catch((err: Error) => {
          showToast(err.message || 'خطا در ارسال SOS', 'danger');
        });
      return;
    }

    finishSosDispatch();
  };

  const triggerSOS = () => {
    commitSOS();
  };

  const dismissSosConfirmSheet = () => {
    setSosConfirmSheetOpen(false);
  };

  const cancelSOS = () => {
    setSosPhase('idle');
    setIsSOSActive(false);
    setSosConfirmSheetOpen(false);
    showToast('هشدار SOS متوقف شد', 'info');
  };

  const toggleSecretAudio = () => {
    if (!isRecordingSecretAudio) {
      setIsRecordingSecretAudio(true);
      addEmergencyEvent('AUDIO', 'ضبط مخفی صدا', 'آغاز ضبط خودکار صوت در پس‌زمینه و آماده‌سازی جهت آپلود امن', 'high');
      showToast('ضبط مخفی صدا آغاز شد و در پس‌زمینه در حال ذخیره است', 'success');
    } else {
      setIsRecordingSecretAudio(false);
      showToast('ضبط مخفی صدا ذخیره و متوقف شد', 'info');
    }
  };

  const toggleLiveLocation = () => {
    const nextVal = !isLiveLocationActive;
    setIsLiveLocationActive(nextVal);
    if (nextVal) {
      addEmergencyEvent('LOCATION', 'اشتراک موقعیت مکانی زنده', 'موقعیت مکانی دقیق روی نقشه فعال شد', 'medium');
      showToast('ردیابی زنده موقعیت با دقت GPS فعال شد', 'success');
    } else {
      showToast('اشتراک موقعیت مکانی متوقف شد', 'info');
    }
  };

  const toggleCarDanger = () => {
    const nextVal = !isCarDangerActive;
    setIsCarDangerActive(nextVal);
    if (nextVal) {
      addEmergencyEvent('THREAT', 'هشدار خطر در خودرو / تاکسی', 'کاربر وضعیت اضطراری حین تردد با خودرو را اعلام کرد', 'critical');
      showToast('حالت اضطراری خطر در خودرو فعال شد و مشخصات مسیر ثبت می‌گردد', 'danger');
    } else {
      showToast('حالت خطر در خودرو غیرفعال شد', 'info');
    }
  };

  const reportCarDanger = (mode: 'accident' | 'threat') => {
    setIsCarDangerActive(true);
    const label =
      mode === 'accident'
        ? 'گزارش تصادف / سانحه در خودرو'
        : 'گزارش تهدید در خودرو / تاکسی';
    addEmergencyEvent('THREAT', 'هشدار خطر در خودرو / تاکسی', label, 'critical');
    showToast('وضعیت اضطراری خودرو ثبت شد؛ موقعیت و مسیر در حال ارسال است', 'danger');
  };

  const toggleShakeSensor = () => {
    const nextVal = !isShakeSensorActive;
    setIsShakeSensorActive(nextVal);
    if (nextVal) {
      showToast('سنسور لرزش گوشی فعال شد (۳ بار تکان شدید = ارسال SOS)', 'success');
    } else {
      showToast('سنسور لرزش گوشی غیرفعال شد', 'info');
    }
  };

  const addEmergencyEvent = (
    type: EventType,
    labelFa: string,
    details?: string,
    severity: 'critical' | 'high' | 'medium' = 'medium',
    meta?: { eventId?: string; notified?: number; total?: number },
  ) => {
    const newEvent: EmergencyEvent = {
      id: meta?.eventId || `ev-${Date.now()}`,
      type,
      typeLabelFa: labelFa,
      userPhone: currentUser.phone,
      userName: currentUser.name,
      timestamp: 'هم‌اکنون',
      timestampFull: new Date().toLocaleTimeString('fa-IR'),
      status: 'ACTIVE',
      location: {
        lat: 35.7219 + (Math.random() - 0.5) * 0.05,
        lng: 51.4012 + (Math.random() - 0.5) * 0.05,
        address: 'تهران، موقعیت شناسایی شده زنده با GPS',
      },
      notifiedContactsCount:
        meta?.notified ?? trustedContacts.filter((c) => c.receiveSOS).length,
      totalContactsCount: meta?.total ?? trustedContacts.length,
      details,
      severity,
    };
    setEvents((prev) => [newEvent, ...prev]);
  };

  const updateEventStatus = (id: string, status: EventStatus) => {
    if (isAuthenticated && currentUser.role === 'admin') {
      void patchAdminEvent(id, status)
        .then((ev) => {
          setEvents((prev) => prev.map((e) => (e.id === id ? ev : e)));
          showToast(`وضعیت رویداد به‌روز شد`, 'info');
        })
        .catch((err: Error) => showToast(err.message, 'danger'));
      return;
    }
    setEvents((prev) =>
      prev.map((ev) => (ev.id === id ? { ...ev, status } : ev))
    );
    showToast(`وضعیت رویداد به ${status === 'RESOLVED' ? 'رسیدگی شده' : status === 'INVESTIGATING' ? 'در حال بررسی' : status === 'FALSE_ALARM' ? 'هشدار کاذب' : 'امدادرسانی شده'} تغییر یافت`, 'info');
  };

  const approveSpecialist = (id: string) => {
    if (isAuthenticated && currentUser.role === 'admin') {
      void patchAdminConsultant(id, 'approve')
        .then((sp) => {
          setSpecialists((prev) => prev.map((s) => (s.id === id ? sp : s)));
          showToast('پروانه و مدارک متخصص تأیید و در سامانه فعال شد', 'success');
        })
        .catch((err: Error) => showToast(err.message, 'danger'));
      return;
    }
    setSpecialists((prev) =>
      prev.map((sp) => (sp.id === id ? { ...sp, status: 'active', isVerified: true } : sp))
    );
    showToast('پروانه و مدارک متخصص تأیید و در سامانه فعال شد', 'success');
  };

  const rejectSpecialist = (id: string) => {
    if (isAuthenticated && currentUser.role === 'admin') {
      void patchAdminConsultant(id, 'reject')
        .then((sp) => {
          setSpecialists((prev) => prev.map((s) => (s.id === id ? sp : s)));
          showToast('درخواست متخصص رد شد', 'danger');
        })
        .catch((err: Error) => showToast(err.message, 'danger'));
      return;
    }
    setSpecialists((prev) =>
      prev.map((sp) => (sp.id === id ? { ...sp, status: 'suspended', isVerified: false } : sp))
    );
    showToast('درخواست متخصص رد شد', 'danger');
  };

  const registerSpecialist = (data: Partial<Specialist>) => {
    const newSp: Specialist = {
      id: `sp-${Date.now()}`,
      name: data.name || 'متخصص جدید',
      title: data.title || 'وکیل پایه یک دادگستری',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
      phone: data.phone || '09120000000',
      email: data.email || 'lawyer@aydad.ir',
      rating: 5.0,
      reviewsCount: 1,
      status: 'pending', // Pending approval by admin!
      isVerified: false,
      specialties: data.specialties && data.specialties.length > 0 ? data.specialties : ['حقوق بانوان', 'جرایم کیفری'],
      barLicenseNumber: data.barLicenseNumber || 'در انتظار استعلام',
      consultationFee: data.consultationFee || 350000,
      hourlyRate: data.hourlyRate || 750000,
      experienceYears: data.experienceYears || 5,
      bio: data.bio || 'متخصص حقوقی آماده قبول پرونده و ارائه مشاوره تخصصی.',
      location: data.location || 'تهران',
      completedCasesCount: 0,
      nationalId: data.nationalId || '0011223344',
      registeredDate: 'امروز',
      documentName: 'مدارک_پروانه_وکالت.pdf',
    };
    setSpecialists((prev) => [newSp, ...prev]);
    showToast('ثبت‌نام شما به عنوان متخصص ثبت شد و پس از بررسی مدارک توسط ادمین فعال می‌گردد', 'success');
  };

  const addTrustedContact = (contact: Omit<TrustedContact, 'id'>) => {
    if (isAuthenticated) {
      void createTrustedContactApi(contact)
        .then((created) => {
          setTrustedContacts((prev) => [...prev, created]);
          showToast(`مخاطب امن «${contact.name}» با موفقیت افزوده شد`, 'success');
        })
        .catch((err: Error) => showToast(err.message, 'danger'));
      return;
    }
    const newContact: TrustedContact = {
      id: `tc-${Date.now()}`,
      ...contact,
    };
    setTrustedContacts((prev) => [...prev, newContact]);
    showToast(`مخاطب امن «${contact.name}» با موفقیت افزوده شد`, 'success');
  };

  const updateTrustedContact = (id: string, patch: UpdateTrustedContactPayload) => {
    if (isAuthenticated) {
      void updateTrustedContactApi(id, patch)
        .then((updated) => {
          setTrustedContacts((prev) => prev.map((c) => (c.id === id ? updated : c)));
          showToast('مخاطب به‌روزرسانی شد', 'success');
        })
        .catch((err: Error) => showToast(err.message, 'danger'));
      return;
    }
    setTrustedContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    );
    showToast('مخاطب به‌روزرسانی شد', 'success');
  };

  const deleteTrustedContact = (id: string) => {
    if (isAuthenticated) {
      void deleteTrustedContactApi(id)
        .then(() => {
          setTrustedContacts((prev) => prev.filter((c) => c.id !== id));
          showToast('مخاطب امن حذف شد', 'info');
        })
        .catch((err: Error) => showToast(err.message, 'danger'));
      return;
    }
    setTrustedContacts((prev) => prev.filter((c) => c.id !== id));
    showToast('مخاطب امن حذف شد', 'info');
  };

  const toggleContactSOS = (id: string) => {
    if (isAuthenticated) {
      void toggleTrustedContactSosApi(id)
        .then((updated) => {
          setTrustedContacts((prev) =>
            prev.map((c) => (c.id === id ? updated : c)),
          );
        })
        .catch((err: Error) => showToast(err.message, 'danger'));
      return;
    }
    setTrustedContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, receiveSOS: !c.receiveSOS } : c)),
    );
  };

  const addProject = (proj: Omit<FreelanceProject, 'id' | 'createdAt' | 'proposalsCount'>) => {
    if (isAuthenticated) {
      void createFreelanceProjectApi({
        title: proj.title,
        description: proj.description,
        category: proj.category,
        budget: proj.budget,
        urgency: proj.urgency,
      })
        .then((created) => {
          setProjects((prev) => [created, ...prev]);
          showToast('درخواست پرونده شما ثبت شد و وکلای متخصص پیشنهادهای خود را ارسال خواهند کرد', 'success');
        })
        .catch((err: Error) => showToast(err.message, 'danger'));
      return;
    }
    const newP: FreelanceProject = {
      id: `fp-${Date.now()}`,
      ...proj,
      proposalsCount: 0,
      createdAt: 'لحظاتی پیش',
    };
    setProjects((prev) => [newP, ...prev]);
    showToast('درخواست پرونده شما ثبت شد و وکلای متخصص پیشنهادهای خود را ارسال خواهند کرد', 'success');
  };

  const addProposal = (prop: Omit<Proposal, 'id' | 'createdAt' | 'status'>) => {
    if (isAuthenticated && currentRole === 'lawyer') {
      void createProposalApi(prop.projectId, {
        price: prop.price,
        estimatedDays: prop.estimatedDays,
        coverLetter: prop.coverLetter,
      })
        .then((created) => {
          setProposals((prev) => [created, ...prev]);
          setProjects((prev) =>
            prev.map((p) =>
              p.id === prop.projectId ? { ...p, proposalsCount: p.proposalsCount + 1 } : p,
            ),
          );
          showToast('پیشنهاد همکاری شما با موفقیت برای موکل ارسال شد', 'success');
        })
        .catch((err: Error) => showToast(err.message, 'danger'));
      return;
    }
    const newProp: Proposal = {
      id: `prop-${Date.now()}`,
      ...prop,
      createdAt: 'هم‌اکنون',
      status: 'pending',
    };
    setProposals((prev) => [newProp, ...prev]);
    // increment proposalsCount on project
    setProjects((prev) =>
      prev.map((p) => (p.id === prop.projectId ? { ...p, proposalsCount: p.proposalsCount + 1 } : p))
    );
    showToast('پیشنهاد همکاری شما با موفقیت برای موکل ارسال شد', 'success');
  };

  const acceptProposal = (proposalId: string) => {
    if (isAuthenticated) {
      void acceptProposalApi(proposalId)
        .then(({ proposal, project }) => {
          if (proposal) {
            setProposals((prev) =>
              prev.map((item) =>
                item.projectId === proposal.projectId
                  ? {
                      ...item,
                      status:
                        item.id === proposalId
                          ? 'accepted'
                          : item.status === 'pending'
                            ? 'rejected'
                            : item.status,
                    }
                  : item,
              ),
            );
          }
          if (project) {
            setProjects((prev) => prev.map((p) => (p.id === project.id ? project : p)));
          }
          showToast('پیشنهاد پذیرفته شد و پرونده به جریان افتاد', 'success');
        })
        .catch((err: Error) => showToast(err.message, 'danger'));
      return;
    }
    const p = proposals.find((x) => x.id === proposalId);
    if (!p) return;
    setProposals((prev) =>
      prev.map((item) => (item.id === proposalId ? { ...item, status: 'accepted' } : item))
    );
    setProjects((prev) =>
      prev.map((proj) => (proj.id === p.projectId ? { ...proj, status: 'in_progress' } : proj))
    );
    showToast(`پیشنهاد ${p.specialistName} پذیرفته شد و پرونده به جریان افتاد`, 'success');
  };

  const addBlogPost = (post: Omit<BlogPost, 'id' | 'views'>) => {
    if (isAuthenticated && currentUser.role === 'admin') {
      void createAdminBlogPost({
        title: post.title,
        summary: post.summary,
        content: post.content,
        category: post.category,
        author: post.author,
        published: post.published,
      })
        .then((created) => {
          setBlogPosts((prev) => [created, ...prev]);
          showToast('مقاله آموزشی جدید منتشر شد', 'success');
        })
        .catch((err: Error) => showToast(err.message, 'danger'));
      return;
    }
    const newB: BlogPost = {
      id: `b-${Date.now()}`,
      ...post,
      views: 12,
    };
    setBlogPosts((prev) => [newB, ...prev]);
    showToast('مقاله آموزشی جدید منتشر شد', 'success');
  };

  const updateBlogPost = (id: string, post: Partial<BlogPost>) => {
    setBlogPosts((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...post } : b))
    );
    showToast('تغییرات مقاله ذخیره شد', 'success');
  };

  const deleteBlogPost = (id: string) => {
    if (isAuthenticated && currentUser.role === 'admin') {
      void deleteAdminBlogPost(id)
        .then(() => {
          setBlogPosts((prev) => prev.filter((b) => b.id !== id));
          showToast('مقاله حذف شد', 'info');
        })
        .catch((err: Error) => showToast(err.message, 'danger'));
      return;
    }
    setBlogPosts((prev) => prev.filter((b) => b.id !== id));
    showToast('مقاله حذف شد', 'info');
  };

  const updateSiteSettings = (newSettings: Partial<SiteSettings>) => {
    if (isAuthenticated && currentUser.role === 'admin') {
      void patchAdminSettings(newSettings)
        .then((saved) => {
          setSiteSettings(saved);
          showToast('تنظیمات سامانه با موفقیت ذخیره شد', 'success');
        })
        .catch((err: Error) => showToast(err.message, 'danger'));
      return;
    }
    setSiteSettings((prev) => ({ ...prev, ...newSettings }));
    showToast('تنظیمات سامانه با موفقیت ذخیره شد', 'success');
  };

  const applyDemoUserForRole = (newRole: UserRole) => {
    if (newRole === 'admin') {
      setCurrentUser(users.find((u) => u.role === 'admin') || users[0]);
    } else if (newRole === 'lawyer') {
      setCurrentUser(users.find((u) => u.role === 'lawyer') || users[4]);
    } else {
      setCurrentUser(users.find((u) => u.role === 'citizen') || users[1]);
    }
  };

  const syncRoleFromRoute = useCallback(
    (newRole: UserRole) => {
      setCurrentRole(newRole);
      if (authHydrated && !isAuthenticated) {
        applyDemoUserForRole(newRole);
      }
    },
    [authHydrated, isAuthenticated, users],
  );

  const applySessionFromApi = useCallback((apiUser: ApiAuthUser) => {
    setIsAuthenticated(true);
    setCurrentUser(apiUserToContextUser(apiUser));
    setCurrentRole(apiUser.role);
    void fetchTrustedContactsApi()
      .then((list) => setTrustedContacts(list))
      .catch(() => {
        /* keep empty or prior */
      });
    if (apiUser.role === 'admin') {
      void fetchAdminEvents().then(setEvents).catch(() => {});
      void fetchAdminUsers().then(setUsers).catch(() => {});
      void fetchAdminConsultants().then(setSpecialists).catch(() => {});
      void fetchAdminBlogPosts().then(setBlogPosts).catch(() => {});
    }
    loadAuthenticatedPlatformData();
  }, [loadAuthenticatedPlatformData]);

  const applyGuestDemoState = useCallback(() => {
    setIsAuthenticated(false);
    setCurrentUser(users.find((u) => u.role === 'citizen') || users[1]);
    setCurrentRole('citizen');
    setTrustedContacts(initialTrustedContacts);
    setProjects(initialProjects);
    setProposals(initialProposals);
    setWalletTransactions(initialWalletTransactions);
    setNotifications([]);
  }, [users]);

  const clearSession = useCallback(() => {
    setIsAuthenticated(false);
    setCurrentUser(users.find((u) => u.role === 'citizen') || users[1]);
    setCurrentRole('citizen');
    setTrustedContacts(initialTrustedContacts);
    setProjects(initialProjects);
    setProposals(initialProposals);
    setWalletTransactions(initialWalletTransactions);
    setNotifications([]);
  }, [users]);

  const handleRoleChange = (newRole: UserRole) => {
    setCurrentRole(newRole);
    if (!isAuthenticated) {
      applyDemoUserForRole(newRole);
    }
    if (newRole === 'admin') {
      showToast('ورود به پنل مدیریت آیداد', 'info');
    } else if (newRole === 'lawyer') {
      showToast('تغییر حالت کاربری به وکیل و فریلنسر حقوقی', 'info');
    } else {
      showToast('تغییر حالت کاربری به شهروند (کاربر عادی)', 'info');
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        currentRole,
        setCurrentRole: handleRoleChange,
        syncRoleFromRoute,
        activeTab,
        setActiveTab,
        adminActiveTab,
        setAdminActiveTab,
        sosPhase,
        isSOSActive,
        setIsSOSActive,
        beginSOSHold,
        cancelSOSHold,
        commitSOS,
        triggerSOS,
        cancelSOS,
        sosConfirmSheetOpen,
        setSosConfirmSheetOpen,
        dismissSosConfirmSheet,
        silentSOS,
        setSilentSOS,
        autoRecordAudioOnSOS,
        setAutoRecordAudioOnSOS,
        isRecordingSecretAudio,
        toggleSecretAudio,
        isLiveLocationActive,
        toggleLiveLocation,
        isCarDangerActive,
        toggleCarDanger,
        reportCarDanger,
        isShakeSensorActive,
        toggleShakeSensor,
        safetyScore,
        events,
        addEmergencyEvent,
        updateEventStatus,
        specialists,
        approveSpecialist,
        rejectSpecialist,
        registerSpecialist,
        updateLawyerProfile,
        users,
        addUser,
        updateUserRole,
        isAuthenticated,
        setIsAuthenticated,
        authHydrated,
        completeAuthHydration,
        applySessionFromApi,
        applyGuestDemoState,
        clearSession,
        updateCurrentUserProfile,
        trustedContacts,
        addTrustedContact,
        updateTrustedContact,
        deleteTrustedContact,
        toggleContactSOS,
        projects,
        addProject,
        proposals,
        addProposal,
        acceptProposal,
        blogPosts,
        addBlogPost,
        updateBlogPost,
        deleteBlogPost,
        siteSettings,
        updateSiteSettings,
        
        // Lawyer App
        lawyerActiveTab,
        setLawyerActiveTab,
        consultations,
        completeConsultation,
        walletTransactions,
        requestPayout,
        lawyerAvailability,
        toggleLawyerAvailability,
        uploadCaseDocument,

        newProjectModalOpen,
        setNewProjectModalOpen,
        selectedLawyerForBooking,
        setSelectedLawyerForBooking,
        
        // Sub-menu modals
        personalInfoModalOpen,
        setPersonalInfoModalOpen,
        securitySettingsModalOpen,
        setSecuritySettingsModalOpen,
        activityHistoryModalOpen,
        setActivityHistoryModalOpen,
        helpSupportModalOpen,
        setHelpSupportModalOpen,
        virtualCompanionModalOpen,
        setVirtualCompanionModalOpen,
        serviceDetailModalOpen,
        setServiceDetailModalOpen,
        selectedServiceCategory,
        setSelectedServiceCategory,
        notificationsDrawerOpen,
        setNotificationsDrawerOpen,
        notifications,
        markNotificationsAsRead,
        saveSecuritySettings,

        viewDeviceFrame,
        setViewDeviceFrame,
        toasts,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
