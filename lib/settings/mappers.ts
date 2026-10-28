import type { SiteSettings as PrismaSiteSettings } from '@prisma/client';
import type { SiteSettings } from '@/types';

export function prismaSettingsToUi(row: PrismaSiteSettings): SiteSettings {
  return {
    emergencyPhone: row.emergencyPhone,
    displayPhone: row.supportPhoneDisplay,
    policePhone: row.policePhone,
    socialEmergencyPhone: row.socialEmergencyPhone,
    aboutTitle: row.aboutTitle,
    aboutContent: row.aboutContent,
    contactTitle: row.contactTitle,
    contactContent: row.contactContent,
    footerSlogan: row.footerTagline ?? '',
    smsGatewayActive: row.smsGatewayActive,
    aiSafetyAnalysisEnabled: row.aiSafetyAnalysisEnabled,
    platformCommissionPercent: row.platformCommissionPercent,
  };
}

export function uiSettingsPatchToPrisma(patch: Partial<SiteSettings>) {
  const data: Record<string, unknown> = {};
  if (patch.emergencyPhone !== undefined) data.emergencyPhone = patch.emergencyPhone;
  if (patch.displayPhone !== undefined) data.supportPhoneDisplay = patch.displayPhone;
  if (patch.policePhone !== undefined) data.policePhone = patch.policePhone;
  if (patch.socialEmergencyPhone !== undefined) data.socialEmergencyPhone = patch.socialEmergencyPhone;
  if (patch.aboutTitle !== undefined) data.aboutTitle = patch.aboutTitle;
  if (patch.aboutContent !== undefined) data.aboutContent = patch.aboutContent;
  if (patch.contactTitle !== undefined) data.contactTitle = patch.contactTitle;
  if (patch.contactContent !== undefined) data.contactContent = patch.contactContent;
  if (patch.footerSlogan !== undefined) data.footerTagline = patch.footerSlogan;
  if (patch.smsGatewayActive !== undefined) data.smsGatewayActive = patch.smsGatewayActive;
  if (patch.aiSafetyAnalysisEnabled !== undefined) {
    data.aiSafetyAnalysisEnabled = patch.aiSafetyAnalysisEnabled;
  }
  if (patch.platformCommissionPercent !== undefined) {
    data.platformCommissionPercent = patch.platformCommissionPercent;
  }
  return data;
}
