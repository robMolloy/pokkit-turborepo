import {
  globalUserPermissionsCollectionName,
  globalUserPermissionsPayloadBuilder,
  userPayloadBuilder,
  usersCollectionName,
} from "@repo/pokkit-db-permissions-ts-helpers";
import type { RecordModel } from "pocketbase";
import type { PocketBase } from "../../config/pocketbaseConfig";

export type GlobalPermissionRole = "admin" | "standard";
export type GlobalPermissionStatus = "pending" | "approved" | "blocked";

export type UserSession = {
  pb: PocketBase;
  userRecord: RecordModel;
};

export async function registerUser(createPbConnection: () => PocketBase): Promise<UserSession> {
  const pb = createPbConnection();
  const payload = userPayloadBuilder.forCreateRandomData();
  const userRecord = await pb.collection(usersCollectionName).create(payload);
  await pb.collection(usersCollectionName).authWithPassword(payload.email, payload.password);
  return { pb, userRecord };
}

/** First auth users collection user; hook provisions approved global superadmin. */
export async function bootstrapProvisioner(createPbConnection: () => PocketBase): Promise<UserSession> {
  return registerUser(createPbConnection);
}

export async function grantGlobalUserPermission(
  provisionerPb: PocketBase,
  args: { userId: string; role: GlobalPermissionRole; status: GlobalPermissionStatus },
) {
  return provisionerPb.collection(globalUserPermissionsCollectionName).create(
    globalUserPermissionsPayloadBuilder.forCreateData(args),
  );
}

export async function getGlobalUserPermissionForUser(pb: PocketBase, userId: string) {
  return pb.collection(globalUserPermissionsCollectionName).getFirstListItem(`userId = "${userId}"`);
}

export async function seedProvisionerAndOtherPermission(createPbConnection: () => PocketBase) {
  const provisioner = await bootstrapProvisioner(createPbConnection);
  const other = await registerUser(createPbConnection);
  const otherPermission = await grantGlobalUserPermission(provisioner.pb, {
    userId: other.userRecord.id,
    role: "standard",
    status: "pending",
  });
  return { provisioner, other, otherPermission };
}

export async function createActorWithGlobalPermission(
  createPbConnection: () => PocketBase,
  provisioner: UserSession,
  role: GlobalPermissionRole,
  status: GlobalPermissionStatus,
): Promise<UserSession & { permissionRecord: RecordModel }> {
  const actor = await registerUser(createPbConnection);
  const permissionRecord = await grantGlobalUserPermission(provisioner.pb, {
    userId: actor.userRecord.id,
    role,
    status,
  });
  return { ...actor, permissionRecord };
}