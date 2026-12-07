import { superuserEmail, superuserPassword } from "@repo/add-default-superuser-pb-ts-helpers";
import {
  globalUserPermissionsCollectionName,
  globalUserPermissionsPayloadBuilder,
} from "@repo/user-permissions-global-pb-ts-helpers";
import { PocketBase, superusersCollectionName } from "@repo/pocketbase-ts-helpers";

type GlobalRole = "standard" | "admin" | "superadmin";
type GlobalStatus = "pending" | "approved" | "blocked";

export type SeedGlobalUserPermissionInput = {
  userId: string;
  role: GlobalRole;
  status: GlobalStatus;
};

/** PocketBase superuser bypasses API rules — use for matrix test fixtures only. */
export async function seedGlobalUserPermissionViaSuperuser(
  pbServeUrl: string,
  input: SeedGlobalUserPermissionInput,
) {
  const superuserPb = new PocketBase(pbServeUrl);
  await superuserPb
    .collection(superusersCollectionName)
    .authWithPassword(superuserEmail, superuserPassword);

  return superuserPb.collection(globalUserPermissionsCollectionName).create(
    globalUserPermissionsPayloadBuilder.forCreateData({
      userId: input.userId,
      role: input.role,
      status: input.status,
    }),
  );
}

/** List is superadmin-only; resolve a row id for view/update/delete-own tests. */
export async function getGlobalUserPermissionRecordIdViaSuperuser(
  pbServeUrl: string,
  userId: string,
): Promise<string> {
  const superuserPb = new PocketBase(pbServeUrl);
  await superuserPb
    .collection(superusersCollectionName)
    .authWithPassword(superuserEmail, superuserPassword);

  const record = await superuserPb
    .collection(globalUserPermissionsCollectionName)
    .getFirstListItem(`userId = "${userId}"`);

  return record.id;
}