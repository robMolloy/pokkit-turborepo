import type PocketBase from "pocketbase";

export const superuserEmail = "admin@admin.com";
export const superuserPassword = "admin@admin.com";
export const superusersCollectionName = "_superusers";

export const authSuperuserWithEmailAndPassword = (
  pb: PocketBase,
  email: string = superuserEmail,
  password: string = superuserPassword,
) => pb.collection(superusersCollectionName).authWithPassword(email, password);
