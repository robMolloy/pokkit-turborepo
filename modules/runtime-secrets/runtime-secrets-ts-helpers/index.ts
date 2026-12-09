import type PocketBase from "pocketbase";

export const superuserEmail = "admin@admin.com";
export const superuserPassword = "admin@admin.com";

export const superusersCollectionName = "_superusers";

export const runtimeSecretsCollectionName = "runtime_secrets";

export const authDefaultSuperuserWithEmailAndPassword = (p: { pb: PocketBase }) =>
  p.pb
    .collection(superusersCollectionName)
    .authWithPassword(superuserEmail, superuserPassword);
