/** UPP-OUP-DELETE-OWN-*: organisation members cannot delete their own organisationUserPermissions row. */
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
} from "@repo/user-permissions-pb-ts-helpers";
import {
  superusersCollectionName,
  userPayloadBuilder,
  usersCollectionName,
  PocketBase,
} from "@repo/pocketbase-ts-helpers";
import fse from "fs-extra";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { sourceTestBuildDirPath } from "../_testConstants";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

const testMetadata =
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionDeleteOwn;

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

  it("UPP-OUP-DELETE-OWN-01 — Reject delete as any organisation admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const approvedOrgAdminPb = createPbConnection();
    const approvedOrgAdminPayload = userPayloadBuilder.forCreateRandomData();
    const approvedOrgAdminRecord = await approvedOrgAdminPb
      .collection(usersCollectionName)
      .create(approvedOrgAdminPayload);
    await approvedOrgAdminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedOrgAdminPayload.email, approvedOrgAdminPayload.password);

    const approvedOrgAdminOupRecord = await superadminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          userId: approvedOrgAdminRecord.id,
          orgId: organisationRecord.id,
          role: "admin",
          status: "approved",
        }),
      );

    const pendingOrgAdminPb = createPbConnection();
    const pendingOrgAdminPayload = userPayloadBuilder.forCreateRandomData();
    const pendingOrgAdminRecord = await pendingOrgAdminPb
      .collection(usersCollectionName)
      .create(pendingOrgAdminPayload);
    await pendingOrgAdminPb
      .collection(usersCollectionName)
      .authWithPassword(pendingOrgAdminPayload.email, pendingOrgAdminPayload.password);

    const pendingOrgAdminOupRecord = await superadminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          userId: pendingOrgAdminRecord.id,
          orgId: organisationRecord.id,
          role: "admin",
          status: "pending",
        }),
      );

    const blockedOrgAdminPb = createPbConnection();
    const blockedOrgAdminPayload = userPayloadBuilder.forCreateRandomData();
    const blockedOrgAdminRecord = await blockedOrgAdminPb
      .collection(usersCollectionName)
      .create(blockedOrgAdminPayload);
    await blockedOrgAdminPb
      .collection(usersCollectionName)
      .authWithPassword(blockedOrgAdminPayload.email, blockedOrgAdminPayload.password);

    const blockedOrgAdminOupRecord = await superadminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          userId: blockedOrgAdminRecord.id,
          orgId: organisationRecord.id,
          role: "admin",
          status: "blocked",
        }),
      );

    await expect(
      approvedOrgAdminPb
        .collection(organisationUserPermissionsCollectionName)
        .delete(approvedOrgAdminOupRecord.id),
    ).rejects.toThrow();
    await expect(
      pendingOrgAdminPb
        .collection(organisationUserPermissionsCollectionName)
        .delete(pendingOrgAdminOupRecord.id),
    ).rejects.toThrow();
    await expect(
      blockedOrgAdminPb
        .collection(organisationUserPermissionsCollectionName)
        .delete(blockedOrgAdminOupRecord.id),
    ).rejects.toThrow();
  });

  it("UPP-OUP-DELETE-OWN-02 — Reject delete as any organisation standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const approvedOrgStandardPb = createPbConnection();
    const approvedOrgStandardPayload = userPayloadBuilder.forCreateRandomData();
    const approvedOrgStandardRecord = await approvedOrgStandardPb
      .collection(usersCollectionName)
      .create(approvedOrgStandardPayload);
    await approvedOrgStandardPb
      .collection(usersCollectionName)
      .authWithPassword(approvedOrgStandardPayload.email, approvedOrgStandardPayload.password);

    const approvedOrgStandardOupRecord = await superadminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          userId: approvedOrgStandardRecord.id,
          orgId: organisationRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    const pendingOrgStandardPb = createPbConnection();
    const pendingOrgStandardPayload = userPayloadBuilder.forCreateRandomData();
    const pendingOrgStandardRecord = await pendingOrgStandardPb
      .collection(usersCollectionName)
      .create(pendingOrgStandardPayload);
    await pendingOrgStandardPb
      .collection(usersCollectionName)
      .authWithPassword(pendingOrgStandardPayload.email, pendingOrgStandardPayload.password);

    const pendingOrgStandardOupRecord = await superadminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          userId: pendingOrgStandardRecord.id,
          orgId: organisationRecord.id,
          role: "standard",
          status: "pending",
        }),
      );

    const blockedOrgStandardPb = createPbConnection();
    const blockedOrgStandardPayload = userPayloadBuilder.forCreateRandomData();
    const blockedOrgStandardRecord = await blockedOrgStandardPb
      .collection(usersCollectionName)
      .create(blockedOrgStandardPayload);
    await blockedOrgStandardPb
      .collection(usersCollectionName)
      .authWithPassword(blockedOrgStandardPayload.email, blockedOrgStandardPayload.password);

    const blockedOrgStandardOupRecord = await superadminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          userId: blockedOrgStandardRecord.id,
          orgId: organisationRecord.id,
          role: "standard",
          status: "blocked",
        }),
      );

    await expect(
      approvedOrgStandardPb
        .collection(organisationUserPermissionsCollectionName)
        .delete(approvedOrgStandardOupRecord.id),
    ).rejects.toThrow();
    await expect(
      pendingOrgStandardPb
        .collection(organisationUserPermissionsCollectionName)
        .delete(pendingOrgStandardOupRecord.id),
    ).rejects.toThrow();
    await expect(
      blockedOrgStandardPb
        .collection(organisationUserPermissionsCollectionName)
        .delete(blockedOrgStandardOupRecord.id),
    ).rejects.toThrow();
  });
});