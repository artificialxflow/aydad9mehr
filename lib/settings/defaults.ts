import type { SiteSettings } from '@/types';

/** Fallback before `/api/settings/public` loads (not mock business data). */
export const defaultSiteSettings: SiteSettings = {
  emergencyPhone: '02182808066',
  displayPhone: '۰۲۱۸۲۸۰۸۰۶۶',
  policePhone: '110',
  socialEmergencyPhone: '123',
  aboutTitle: 'درباره آیداد',
  aboutContent:
    'آیداد سامانه هوشمند امنیت شخصی، هشدار اضطراری و دسترسی به مشاوره حقوقی است.',
  contactTitle: 'تماس با ما',
  contactContent: 'برای پشتیبانی با شماره زیر تماس بگیرید.',
  footerSlogan: 'امنیت هوشمند برای شما',
  smsGatewayActive: true,
  aiSafetyAnalysisEnabled: true,
  platformCommissionPercent: 12,
};
