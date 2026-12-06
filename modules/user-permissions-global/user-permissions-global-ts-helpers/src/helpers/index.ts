import PocketBase from "pocketbase";
import z from "zod";
import { usersCollectionName } from "@repo/pocketbase-ts-helpers";
import type { TUserPayloadCreateData } from "@repo/pocketbase-ts-helpers";
import { globalUserPermissionsCollectionName } from "../collectionNames";

export type TGlobalUserPermissionsRole = "superadmin" | "admin" | "standard";
export type TGlobalUserPermissionsStatus = "approved" | "pending" | "blocked";

export const globalUserPermissionSchema = z.object({
  id: z.string(),
  userId: z.string(),
  role: z.enum(["superadmin", "admin", "standard"]),
  status: z.enum(["approved", "pending", "blocked"]),
});
export type TGlobalUserPermission = z.infer<typeof globalUserPermissionSchema>;
export type TGlobalUserPermissionsCreatePayload = {
  userId: string;
  role: TGlobalUserPermissionsRole;
  status: TGlobalUserPermissionsStatus;
};

export const globalUserPermissionsPayloadBuilder = {
  forCreateData: <T extends TGlobalUserPermissionsCreatePayload>(p: T) =>
    ({ userId: p.userId, role: p.role, status: p.status }) as T,
};

export const userPermissionsCollectionNames = [globalUserPermissionsCollectionName];

export const createUserAndPermissions = async (p: {
  user: {
    toBeActionedByPb: PocketBase;
    payload: TUserPayloadCreateData;
    shouldAuthenticate?: boolean;
  };
  globalUserPermissions?: {
    toBeActionedByPb: PocketBase;
    payload: Omit<TGlobalUserPermissionsCreatePayload, "userId">;
  };
}) => {
  const userRecord = await p.user.toBeActionedByPb
    .collection(usersCollectionName)
    .create(p.user.payload);

  const shouldAuthenticate = p.user.shouldAuthenticate ?? true;
  if (shouldAuthenticate) {
    await p.user.toBeActionedByPb
      .collection(usersCollectionName)
      .authWithPassword(p.user.payload.email, p.user.payload.password);
  }

  const globalUserPermissionsRecord = await (() => {
    if (!p.globalUserPermissions) return undefined;
    return p.globalUserPermissions.toBeActionedByPb
      .collection(globalUserPermissionsCollectionName)
      .create(
        globalUserPermissionsPayloadBuilder.forCreateData({
          ...p.globalUserPermissions.payload,
          userId: userRecord.id,
        }),
      );
  })();

  return { userRecord, globalUserPermissionsRecord };
};