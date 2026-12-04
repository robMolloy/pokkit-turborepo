import z from "zod";

export type TUserPayloadCreateData = {
  email: string;
  password: string;
  passwordConfirm: string;
};

const createRandomEmailAddress = () => `test${Math.floor(Math.random() * 10000000)}@example.com`;

function createRandomUserEmailPasswordData(): TUserPayloadCreateData {
  const email = createRandomEmailAddress();
  return { email, password: email, passwordConfirm: email };
}

const userPayloadBuilderInit = {
  forCreateData: <T extends TUserPayloadCreateData>(p: T) =>
    ({
      email: p.email,
      password: p.password,
      passwordConfirm: p.passwordConfirm,
    }) as T,
};

export const userPayloadBuilder = {
  ...userPayloadBuilderInit,
  forCreateRandomData: () =>
    userPayloadBuilderInit.forCreateData(createRandomUserEmailPasswordData()),
};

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

export type TOrganisationUserPermissionsRole = "admin" | "standard";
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