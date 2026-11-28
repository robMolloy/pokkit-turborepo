import type PocketBase from "pocketbase";

export const superuserEmail = "admin@admin.com";
export const superuserPassword = "admin@admin.com";
export const superusersCollectionName = "_superusers";

export type TAuthSuperuserWithEmailAndPasswordData = {
  email?: string;
  password?: string;
};

export const authSuperuserWithEmailAndPassword = (p: {
  pb: PocketBase;
  data?: TAuthSuperuserWithEmailAndPasswordData;
}) =>
  p.pb
    .collection(superusersCollectionName)
    .authWithPassword(p.data?.email ?? superuserEmail, p.data?.password ?? superuserPassword);
