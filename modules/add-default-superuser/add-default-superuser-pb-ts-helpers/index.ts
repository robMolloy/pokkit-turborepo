import type PocketBase from "pocketbase";

export const superuserEmail = "admin@admin.com";
export const superuserPassword = "admin@admin.com";
export const superusersCollectionName = "_superusers";

export const authSuperuserWithEmailAndPassword = (p: {
  pb: PocketBase;
  email?: string;
  password?: string;
}) =>
  p.pb
    .collection(superusersCollectionName)
    .authWithPassword(p.email ?? superuserEmail, p.password ?? superuserPassword);
