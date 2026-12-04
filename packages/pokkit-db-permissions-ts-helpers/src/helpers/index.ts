import { usersCollectionName } from "@repo/pocketbase-ts-helpers";
import {
  globalUserPermissionsCollectionName,
  organisationUserPermissionsCollectionName,
  organisationsCollectionName,
} from "@repo/user-permissions-pb-ts-helpers";

export {
  usersCollectionName,
  userPayloadBuilder,
  superuserPayloadBuilder,
  type TUserPayloadCreateData,
  type TSuperuserPayloadCreateData,
  type TAuthCollectionCreatePayload,
} from "@repo/pocketbase-ts-helpers";

export {
  globalUserPermissionsCollectionName,
  organisationsCollectionName,
  organisationUserPermissionsCollectionName,
  globalUserPermissionSchema,
  globalUserPermissionsPayloadBuilder,
  organisationsPayloadBuilder,
  organisationUserPermissionsPayloadBuilder,
  createUserAndPermissions,
  userPermissionsCollectionNames,
  type TGlobalUserPermission,
  type TGlobalUserPermissionsRole,
  type TGlobalUserPermissionsStatus,
  type TGlobalUserPermissionsCreatePayload,
  type TOrganisationsCreatePayload,
  type TOrganisationUserPermissionsRole,
  type TOrganisationUserPermissionsStatus,
  type TOrganisationUserPermissionsCreatePayload,
  type TOrganisationUserPermissionsUpdatePayload,
} from "@repo/user-permissions-pb-ts-helpers";

export const pokkitDbPermissionsCollectionNames = [
  usersCollectionName,
  globalUserPermissionsCollectionName,
  organisationUserPermissionsCollectionName,
  organisationsCollectionName,
];