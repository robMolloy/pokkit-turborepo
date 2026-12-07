import PocketBase from "pocketbase";
import { usersCollectionName } from "@repo/pocketbase-ts-helpers";
import type { TUserPayloadCreateData } from "@repo/pocketbase-ts-helpers";
import {
  organisationUserPermissionsCollectionName,
  organisationsCollectionName,
} from "../collectionNames";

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
      name: `Organisation ${randomNumber}`,
      description: `Desc ${randomNumber}`,
    });
  },
};

export type TOrganisationUserPermissionsRole = "admin" | "standard";
export type TOrganisationUserPermissionsStatus = "approved" | "pending" | "blocked";
export type TOrganisationUserPermissionsCreatePayload = {
  organisationId: string;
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
      organisationId: p.organisationId,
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

export const userPermissionsOrganisationCollectionNames = [
  organisationUserPermissionsCollectionName,
  organisationsCollectionName,
];

export const createUserAndOrganisationPermissions = async (p: {
  user: {
    toBeActionedByPb: PocketBase;
    payload: TUserPayloadCreateData;
    shouldAuthenticate?: boolean;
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

  return { userRecord, organisationUserPermissionsRecords };
};