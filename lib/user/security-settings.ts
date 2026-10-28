export type SecuritySettingsUi = {
  silentSos: boolean;
  autoRecordAudioOnSos: boolean;
  shakeSensorEnabled: boolean;
  pinLockEnabled: boolean;
};

export function dbSecurityToUi(row: {
  silentSos: boolean;
  autoRecordAudioOnSos: boolean;
  shakeSensorEnabled: boolean;
  pinLockEnabled: boolean;
}): SecuritySettingsUi {
  return {
    silentSos: row.silentSos,
    autoRecordAudioOnSos: row.autoRecordAudioOnSos,
    shakeSensorEnabled: row.shakeSensorEnabled,
    pinLockEnabled: row.pinLockEnabled,
  };
}

export const defaultSecuritySettings: SecuritySettingsUi = {
  silentSos: false,
  autoRecordAudioOnSos: true,
  shakeSensorEnabled: false,
  pinLockEnabled: false,
};
