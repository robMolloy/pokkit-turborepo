export const pokkitDbConfigSyncTestsMetadata = {
  collectionFileValid: { portNumber: 18200, name: "pokkitDbConfigSyncValidCollectionFileTests" },
  collectionFileInvalid: { portNumber: 18201, name: "pokkitDbConfigSyncCollectionFileInvalidTests" },
  collectionFileMissing: { portNumber: 18202, name: "pokkitDbConfigSyncCollectionFileMissingTests" },
  secretFileValid: { portNumber: 18203, name: "pokkitDbConfigSyncSecretFileValidTests" },
  secretFileInvalid: { portNumber: 18204, name: "pokkitDbConfigSyncSecretFileInvalidTests" },
  secretFileMissing: { portNumber: 18205, name: "pokkitDbConfigSyncSecretFileMissingTests" },
  settingsFileValid: { portNumber: 18206, name: "pokkitDbConfigSyncSettingsFileValidTests" },
  settingsFileInvalid: { portNumber: 18207, name: "pokkitDbConfigSyncSettingsFileInvalidTests" },
  settingsFileMissing: { portNumber: 18208, name: "pokkitDbConfigSyncSettingsFileMissingTests" },
} as const satisfies { [k: string]: { portNumber: number; name: string } };
