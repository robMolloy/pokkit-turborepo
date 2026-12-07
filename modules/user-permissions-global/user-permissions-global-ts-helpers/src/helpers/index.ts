import PocketBase from "pocketbase";
import z from "zod";
import { usersCollectionName } from "@repo/pocketbase-ts-helpers";
import type { TUserPayloadCreateData } from "@repo/pocketbase-ts-helpers";
import { globalUserPermissionsCollectionName } from "../collectionNames";

export const globalUserPermissionsRole = z.enum(["superadmin", "admin", "standard"]);
export const globalUserPermissionsStatus = z.enum(["approved", "pending", "blocked"]);

export type TGlobalUserPermissionsRole = z.infer<typeof globalUserPermissionsRole>;
export type TGlobalUserPermissionsStatus = z.infer<typeof globalUserPermissionsStatus>;

export const globalUserPermissionSchema = z.object({
  id: z.string(),
  userId: z.string(),
  role: globalUserPermissionsRole,
  status: globalUserPermissionsStatus,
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

export const userPermissionsGlobalCollectionNames = [globalUserPermissionsCollectionName];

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
