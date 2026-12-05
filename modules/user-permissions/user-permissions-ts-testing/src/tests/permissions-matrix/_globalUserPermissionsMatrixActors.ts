import {
  globalUserPermissionsCollectionName,
  globalUserPermissionsPayloadBuilder,
  type TGlobalUserPermissionsRole,
  type TGlobalUserPermissionsStatus,
} from "@repo/user-permissions-pb-ts-helpers";
import { userPayloadBuilder, usersCollectionName } from "@repo/pocketbase-ts-helpers";
import type PocketBase from "pocketbase";

export type CreatePbConnection = () => PocketBase;

export async function createAuthenticatedUser(createPbConnection: CreatePbConnection) {
  const pb = createPbConnection();
  const payload = userPayloadBuilder.forCreateRandomData();
  const record = await pb.collection(usersCollectionName).create(payload);
  await pb.collection(usersCollectionName).authWithPassword(payload.email, payload.password);
  return { pb, record, payload };
}

export async function seedGlobalUserPermissions(
  seedingPb: PocketBase,
  args: {
    userId: string;
    role: TGlobalUserPermissionsRole;
    status: TGlobalUserPermissionsStatus;
  },
) {
  return seedingPb.collection(globalUserPermissionsCollectionName).create(
    globalUserPermissionsPayloadBuilder.forCreateData(args),
  );
}

/** First user after truncate — hook provisions approved global superadmin permissions. */
export async function createBootstrapSuperadmin(createPbConnection: CreatePbConnection) {
  return createAuthenticatedUser(createPbConnection);
}

export async function createUserWithGlobalPermissions(
  createPbConnection: CreatePbConnection,
  seedingSuperadminPb: PocketBase,
  role: "admin" | "standard",
  status: TGlobalUserPermissionsStatus,
) {
  const actor = await createAuthenticatedUser(createPbConnection);
  const gup = await seedGlobalUserPermissions(seedingSuperadminPb, {
    userId: actor.record.id,
    role,
    status,
  });
  return { ...actor, gup };
}

/** Another user's globalUserPermissions row (standard / approved) for OTHER-record actions. */
export async function createOtherTargetUser(
  createPbConnection: CreatePbConnection,
  seedingSuperadminPb: PocketBase,
) {
  const target = await createAuthenticatedUser(createPbConnection);
  const gup = await seedGlobalUserPermissions(seedingSuperadminPb, {
    userId: target.record.id,
    role: "standard",
    status: "approved",
  });
  return { ...target, gup };
}

export async function getGlobalUserPermissionsForUserId(pb: PocketBase, userId: string) {
  return pb.collection(globalUserPermissionsCollectionName).getFirstListItem(`userId = "${userId}"`);
}