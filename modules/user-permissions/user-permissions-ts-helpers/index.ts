import type PocketBase from "pocketbase";

export const superuserEmail = "admin@admin.com";
export const superuserPassword = "admin@admin.com";

export const superusersCollectionName = "_superusers";

export const globalUserPermissionsCollectionName = "globalUserPermissions";
export const organisationsCollectionName = "organisations";
export const organisationUserPermissionsCollectionName = "organisationUserPermissions";

/** PocketBase migrations registered by user-permissions-pb-plugin (excludes add-default-superuser). */
export const userPermissionsPbPluginMigrationCount = 3;

/**
 * `migrate down` steps to drop permission collections on user-permissions-pb-app:
 * add-default-superuser `main.go`, then the three plugin collection migrations (newest first).
 */
export const userPermissionsCollectionsMigrateDownCount =
  userPermissionsPbPluginMigrationCount + 1;

export const userPermissionsCollectionNames = [
  globalUserPermissionsCollectionName,
  organisationUserPermissionsCollectionName,
  organisationsCollectionName,
] as const;

export const authDefaultSuperuserWithEmailAndPassword = (p: { pb: PocketBase }) =>
  p.pb
    .collection(superusersCollectionName)
    .authWithPassword(superuserEmail, superuserPassword);
