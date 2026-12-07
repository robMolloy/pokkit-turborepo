/** UPP-OUP-DELETE-OWN-*: no role may delete their own organisationUserPermissions row. */
import {
  getPbFilePath,
  getPbServeUrl,
  killPbInstance,
  servePb,
  truncatePbCollections,
  upsertPbAdminCredentialsFromCli,
} from "@repo/pokkit-testing";
import { superuserEmail, superuserPassword } from "@repo/add-default-superuser-pb-ts-helpers";
import {
  organisationUserPermissionsCollectionName,
  organisationUserPermissionsPayloadBuilder,
  organisationsCollectionName,
  organisationsPayloadBuilder,
} from "@repo/user-permissions-organisation-pb-ts-helpers";
import {
  PocketBase,
  superusersCollectionName,
  userPayloadBuilder,
  usersCollectionName,
} from "@repo/pocketbase-ts-helpers";
import fse from "fs-extra";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { sourceTestBuildDirPath } from "../_testConstants";
import { userPermissionsOrganisationMatrixTestsMetadata } from "./_userPermissionsOrganisationMatrixTestsMetadata";

const testMetadata =
  userPermissionsOrganisationMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionDeleteOwn;

const testSuiteName = testMetadata.name;
const pbPortNumber = testMetadata.portNumber;

const pbDirPath = `./.test-environments/_sandboxes/${testSuiteName}`;
const logFilePath = `./.test-environments/_logs/${testSuiteName}`;
const pbFilePath = getPbFilePath({ pbDirPath });
const pbServeUrl = getPbServeUrl({ pbPortNumber });

const createPbConnection = () => new PocketBase(pbServeUrl);

describe(`${testSuiteName} tests`, () => {
  beforeAll(async () => {
    await killPbInstance({ pbPortNumber });

    fse.removeSync(pbDirPath);
    fse.copySync(sourceTestBuildDirPath, pbDirPath);

    await servePb({ pbFilePath, pbPortNumber, logFilePath });
    await upsertPbAdminCredentialsFromCli({ pbFilePath, superuserEmail, superuserPassword });
  });

  afterAll(async () => {
    killPbInstance({ pbPortNumber });
    await fse.remove(pbDirPath);
  }, 30000);

  beforeEach(async () => {
    await truncatePbCollections({
      pbPortNumber,
      superuserEmail,
      superuserPassword,
      ignoreCollections: [superusersCollectionName],
    });
  });

  it("is connection healthy", async () => {
    const pb = createPbConnection();
    const isHealthy = await pb.health.check();
    expect(isHealthy.code).toBe(200);
  });

  it("UPP-OUP-DELETE-OWN-01 — Reject delete as any organisation superadmin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const approvedOrgSuperadminUserPb = createPbConnection();
    const approvedOrgSuperadminUserPayload = userPayloadBuilder.forCreateRandomData();
    const approvedOrgSuperadminUserRecord = await approvedOrgSuperadminUserPb
      .collection(usersCollectionName)
      .create(approvedOrgSuperadminUserPayload);
    await approvedOrgSuperadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        approvedOrgSuperadminUserPayload.email,
        approvedOrgSuperadminUserPayload.password,
      );
    const approvedOwnOup = await superuserPb
      .collection(organisationUserPermissionsCollectionName)
      .create({
          organisationId: organisationRecord.id,
          userId: approvedOrgSuperadminUserRecord.id,
          role: "superadmin",
          status: "approved",
        });

    const pendingOrgSuperadminUserPb = createPbConnection();
    const pendingOrgSuperadminUserPayload = userPayloadBuilder.forCreateRandomData();
    const pendingOrgSuperadminUserRecord = await pendingOrgSuperadminUserPb
      .collection(usersCollectionName)
      .create(pendingOrgSuperadminUserPayload);
    await pendingOrgSuperadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        pendingOrgSuperadminUserPayload.email,
        pendingOrgSuperadminUserPayload.password,
      );
    const pendingOwnOup = await superuserPb
      .collection(organisationUserPermissionsCollectionName)
      .create({
          organisationId: organisationRecord.id,
          userId: pendingOrgSuperadminUserRecord.id,
          role: "superadmin",
          status: "pending",
        });

    const blockedOrgSuperadminUserPb = createPbConnection();
    const blockedOrgSuperadminUserPayload = userPayloadBuilder.forCreateRandomData();
    const blockedOrgSuperadminUserRecord = await blockedOrgSuperadminUserPb
      .collection(usersCollectionName)
      .create(blockedOrgSuperadminUserPayload);
    await blockedOrgSuperadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        blockedOrgSuperadminUserPayload.email,
        blockedOrgSuperadminUserPayload.password,
      );
    const blockedOwnOup = await superuserPb
      .collection(organisationUserPermissionsCollectionName)
      .create({
          organisationId: organisationRecord.id,
          userId: blockedOrgSuperadminUserRecord.id,
          role: "superadmin",
          status: "blocked",
        });

    await expect(
      approvedOrgSuperadminUserPb
        .collection(organisationUserPermissionsCollectionName)
        .delete(approvedOwnOup.id),
    ).rejects.toThrow();
    await expect(
      pendingOrgSuperadminUserPb
        .collection(organisationUserPermissionsCollectionName)
        .delete(pendingOwnOup.id),
    ).rejects.toThrow();
    await expect(
      blockedOrgSuperadminUserPb
        .collection(organisationUserPermissionsCollectionName)
        .delete(blockedOwnOup.id),
    ).rejects.toThrow();
  });

  it("UPP-OUP-DELETE-OWN-02 — Reject delete as any organisation admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const approvedOrgAdminUserPb = createPbConnection();
    const approvedOrgAdminUserPayload = userPayloadBuilder.forCreateRandomData();
    const approvedOrgAdminUserRecord = await approvedOrgAdminUserPb
      .collection(usersCollectionName)
      .create(approvedOrgAdminUserPayload);
    await approvedOrgAdminUserPb
      .collection(usersCollectionName)
      .authWithPassword(approvedOrgAdminUserPayload.email, approvedOrgAdminUserPayload.password);
    const approvedOwnOup = await superuserPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: organisationRecord.id,
          userId: approvedOrgAdminUserRecord.id,
          role: "admin",
          status: "approved",
        }),
      );

    const pendingOrgAdminUserPb = createPbConnection();
    const pendingOrgAdminUserPayload = userPayloadBuilder.forCreateRandomData();
    const pendingOrgAdminUserRecord = await pendingOrgAdminUserPb
      .collection(usersCollectionName)
      .create(pendingOrgAdminUserPayload);
    await pendingOrgAdminUserPb
      .collection(usersCollectionName)
      .authWithPassword(pendingOrgAdminUserPayload.email, pendingOrgAdminUserPayload.password);
    const pendingOwnOup = await superuserPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: organisationRecord.id,
          userId: pendingOrgAdminUserRecord.id,
          role: "admin",
          status: "pending",
        }),
      );

    const blockedOrgAdminUserPb = createPbConnection();
    const blockedOrgAdminUserPayload = userPayloadBuilder.forCreateRandomData();
    const blockedOrgAdminUserRecord = await blockedOrgAdminUserPb
      .collection(usersCollectionName)
      .create(blockedOrgAdminUserPayload);
    await blockedOrgAdminUserPb
      .collection(usersCollectionName)
      .authWithPassword(blockedOrgAdminUserPayload.email, blockedOrgAdminUserPayload.password);
    const blockedOwnOup = await superuserPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: organisationRecord.id,
          userId: blockedOrgAdminUserRecord.id,
          role: "admin",
          status: "blocked",
        }),
      );

    await expect(
      approvedOrgAdminUserPb
        .collection(organisationUserPermissionsCollectionName)
        .delete(approvedOwnOup.id),
    ).rejects.toThrow();
    await expect(
      pendingOrgAdminUserPb
        .collection(organisationUserPermissionsCollectionName)
        .delete(pendingOwnOup.id),
    ).rejects.toThrow();
    await expect(
      blockedOrgAdminUserPb
        .collection(organisationUserPermissionsCollectionName)
        .delete(blockedOwnOup.id),
    ).rejects.toThrow();
  });

  it("UPP-OUP-DELETE-OWN-03 — Reject delete as any organisation standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const approvedOrgStandardUserPb = createPbConnection();
    const approvedOrgStandardUserPayload = userPayloadBuilder.forCreateRandomData();
    const approvedOrgStandardUserRecord = await approvedOrgStandardUserPb
      .collection(usersCollectionName)
      .create(approvedOrgStandardUserPayload);
    await approvedOrgStandardUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        approvedOrgStandardUserPayload.email,
        approvedOrgStandardUserPayload.password,
      );
    const approvedOwnOup = await superuserPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: organisationRecord.id,
          userId: approvedOrgStandardUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    const pendingOrgStandardUserPb = createPbConnection();
    const pendingOrgStandardUserPayload = userPayloadBuilder.forCreateRandomData();
    const pendingOrgStandardUserRecord = await pendingOrgStandardUserPb
      .collection(usersCollectionName)
      .create(pendingOrgStandardUserPayload);
    await pendingOrgStandardUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        pendingOrgStandardUserPayload.email,
        pendingOrgStandardUserPayload.password,
      );
    const pendingOwnOup = await superuserPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: organisationRecord.id,
          userId: pendingOrgStandardUserRecord.id,
          role: "standard",
          status: "pending",
        }),
      );

    const blockedOrgStandardUserPb = createPbConnection();
    const blockedOrgStandardUserPayload = userPayloadBuilder.forCreateRandomData();
    const blockedOrgStandardUserRecord = await blockedOrgStandardUserPb
      .collection(usersCollectionName)
      .create(blockedOrgStandardUserPayload);
    await blockedOrgStandardUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        blockedOrgStandardUserPayload.email,
        blockedOrgStandardUserPayload.password,
      );
    const blockedOwnOup = await superuserPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: organisationRecord.id,
          userId: blockedOrgStandardUserRecord.id,
          role: "standard",
          status: "blocked",
        }),
      );

    await expect(
      approvedOrgStandardUserPb
        .collection(organisationUserPermissionsCollectionName)
        .delete(approvedOwnOup.id),
    ).rejects.toThrow();
    await expect(
      pendingOrgStandardUserPb
        .collection(organisationUserPermissionsCollectionName)
        .delete(pendingOwnOup.id),
    ).rejects.toThrow();
    await expect(
      blockedOrgStandardUserPb
        .collection(organisationUserPermissionsCollectionName)
        .delete(blockedOwnOup.id),
    ).rejects.toThrow();
  });
});