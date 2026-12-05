import PocketBase from "pocketbase";
import z from "zod";
import { usersCollectionName } from "@repo/pocketbase-ts-helpers";
import type { TUserPayloadCreateData } from "@repo/pocketbase-ts-helpers";
import {
  globalUserPermissionsCollectionName,
  organisationUserPermissionsCollectionName,
  organisationsCollectionName,
} from "../collectionNames";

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

export type TOrganisationsCreatePayload = {
  name: string;
  description: string;
};

const organisationsPayloadBuilderInit = {
  forCreateData: <T extends TOrganisationsCreatePayload>(p: T) =>
    ({ name: p.name, description: p.description }) as T,
};

export const organisationsPayloadBuilder = {
  ...organisationsPayloadBuilderInit,
  forCreateRandomData: () => {
    const randomNumber = Math.floor(Math.random() * 1000000000000000000);
    return organisationsPayloadBuilderInit.forCreateData({
      name: `Org ${randomNumber}`,
      description: `Desc ${randomNumber}`,
    });
  },
};

export type TOrganisationUserPermissionsRole = "superadmin" | "admin" | "standard";
export type TOrganisationUserPermissionsStatus = "approved" | "pending" | "blocked";
export type TOrganisationUserPermissionsCreatePayload = {
  orgId: string;
  userId: string;
  role: TOrganisationUserPermissionsRole;
  status: TOrganisationUserPermissionsStatus;
};
export type TOrganisationUserPermissionsUpdatePayload = {
  role?: TOrganisationUserPermissionsRole;
  status?: TOrganisationUserPermissionsStatus;
};

export const organisationUserPermissionsPayloadBuilder = {
  forCreateData: <T extends TOrganisationUserPermissionsCreatePayload>(p: T) =>
    ({
      orgId: p.orgId,
      userId: p.userId,
      role: p.role,
      status: p.status,
    }) as T,
  forUpdateData: <T extends TOrganisationUserPermissionsUpdatePayload>(p: T) =>
    ({
      role: p.role,
      status: p.status,
    }) as T,
};

export const userPermissionsCollectionNames = [
  globalUserPermissionsCollectionName,
  organisationUserPermissionsCollectionName,
  organisationsCollectionName,
];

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
  organisationUserPermissions?: {
    toBeActionedByPb: PocketBase;
    payload: Omit<TOrganisationUserPermissionsCreatePayload, "userId">;
  }[];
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

  const organisationUserPermissionsRecordsPrmosises = (() => {
    if (!p.organisationUserPermissions) return [];
    return p.organisationUserPermissions.map((x) => {
      const payload = { ...x.payload, userId: userRecord.id };
      return x.toBeActionedByPb
        .collection(organisationUserPermissionsCollectionName)
        .create(organisationUserPermissionsPayloadBuilder.forCreateData(payload));
    });
  })();

  const organisationUserPermissionsRecords = await Promise.all(
    organisationUserPermissionsRecordsPrmosises,
  );

  return { userRecord, globalUserPermissionsRecord, organisationUserPermissionsRecords };
};