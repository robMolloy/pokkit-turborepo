import type PocketBase from "pocketbase";

export const superuserEmail = "admin@admin.com";
export const superuserPassword = "admin@admin.com";

export const superusersCollectionName = "_superusers";

export const usersCollectionName = "users";
export const globalUserPermissionsCollectionName = "globalUserPermissions";
export const organisationsCollectionName = "organisations";
export const organisationUserPermissionsCollectionName = "organisationUserPermissions";

/** Collections created by the user-permissions PocketBase plugin migrations. */
export const userPermissionsCollectionNames = [
  usersCollectionName,
  globalUserPermissionsCollectionName,
  organisationUserPermissionsCollectionName,
  organisationsCollectionName,
] as const;

export const authDefaultSuperuserWithEmailAndPassword = (p: { pb: PocketBase }) =>
  p.pb
    .collection(superusersCollectionName)
    .authWithPassword(superuserEmail, superuserPassword);
