export const testsMetadata = {
  pocketbaseViewLogs: { portNumber: 18119, name: "pocketbaseViewLogs" },
  pocketbaseStandardUser: { portNumber: 18120, name: "pocketbaseStandardUser" },
  pokkitDbConfigSyncCollection: { portNumber: 18121, name: "pokkitDbConfigSyncCollection" },
  pokkitDbConfigSyncSecretsNoFile: { portNumber: 18122, name: "pokkitDbConfigSyncSecretsNoFile" },
  pokkitDbConfigSyncSecrets: { portNumber: 18132, name: "pokkitDbConfigSyncSecrets" },

  pokkitDbConfigSyncSettingsCustomFile: {
    portNumber: 18124,
    name: "pokkitDbConfigSyncSettingsCustomFile",
  },
  pokkitDbConfigSyncSettingsErrorFile: {
    portNumber: 18125,
    name: "pokkitDbConfigSyncSettingsErrorFile",
  },
  pokkitDbConfigSyncSettingsNoFile: { portNumber: 18126, name: "pokkitDbConfigSyncSettingsNoFile" },
  pokkitDbConfigSyncSettings: { portNumber: 18127, name: "pokkitDbConfigSyncSettings" },

  pokkitDbPermissionsNoCollectionsFile: {
    portNumber: 18128,
    name: "pokkitDbPermissionsNoCollectionsFile",
  },
  pokkitDbPermissionsFirstUserIsSuperadmin: {
    portNumber: 18129,
    name: "pokkitDbPermissionsFirstUserIsSuperadmin",
  },
  pokkitDbViewLogs: { portNumber: 18130, name: "pokkitDbViewLogs" },
  pokkitDbPermissionsMergeAnyCrudActionIfStandardGlobalUserCollectionSchema: {
    portNumber: 18131,
    name: "pokkitDbPermissionsMergeAnyCrudActionIfStandardGlobalUserCollectionSchema",
  },
  pokkitDbPermissionsServeWithoutCollectionsFile: {
    portNumber: 18133,
    name: "pokkitDbPermissionsServeWithoutCollectionsFile",
  },
} as const satisfies { [k: string]: { portNumber: number; name: string } };
