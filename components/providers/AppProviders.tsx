'use client';

import { AppProvider } from '@/context/AppContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { RouteSync } from '@/components/providers/RouteSync';
import { SOSConfirmSheet } from '@/components/user/SOSConfirmSheet';
import { AuthModal } from '@/components/auth/AuthModal';
import { NewProjectModal } from '@/components/user/NewProjectModal';
import { BookingConsultationModal } from '@/components/user/BookingConsultationModal';
import { ToastContainer } from '@/components/common/ToastContainer';
import { NotificationsDrawer } from '@/components/user/NotificationsDrawer';
import { VirtualCompanionModal } from '@/components/user/VirtualCompanionModal';
import { HelpSupportModal } from '@/components/user/HelpSupportModal';
import { ServiceDetailModal } from '@/components/user/ServiceDetailModal';
import { PersonalInfoModal } from '@/components/user/PersonalInfoModal';
import { SecuritySettingsModal } from '@/components/user/SecuritySettingsModal';
import { ActivityHistoryModal } from '@/components/user/ActivityHistoryModal';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <AppProvider>
        <RouteSync />
        {children}
        <SOSConfirmSheet />
        <AuthModal />
        <NewProjectModal />
        <BookingConsultationModal />
        <NotificationsDrawer />
        <VirtualCompanionModal />
        <HelpSupportModal />
        <ServiceDetailModal />
        <PersonalInfoModal />
        <SecuritySettingsModal />
        <ActivityHistoryModal />
        <ToastContainer />
      </AppProvider>
    </ThemeProvider>
  );
}
