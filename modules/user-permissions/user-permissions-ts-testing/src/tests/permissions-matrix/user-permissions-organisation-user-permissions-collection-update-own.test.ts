/** UPP-OUP-UPDATE-OWN-*: organisation members cannot update their own organisationUserPermissions row. */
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
  organisationsCollectionName,
  organisationsPayloadBuilder,
  organisationUserPermissionsCollectionName,
  organisationUserPermissionsPayloadBuilder,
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
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionUpdateOwn;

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

  it("UPP-OUP-UPDATE-OWN-01 — Reject update as any organisation admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const tryUpdateOwn = async (p: {
      actorPb: PocketBase;
      actorUserId: string;
      status: "approved" | "pending" | "blocked";
    }) => {
      const ownOup = await superadminUserPb
        .collection(organisationUserPermissionsCollectionName)
        .create(
          organisationUserPermissionsPayloadBuilder.forCreateData({
            orgId: organisationRecord.id,
            userId: p.actorUserId,
            role: "admin",
            status: p.status,
          }),
        );

      await expect(
        p.actorPb.collection(organisationUserPermissionsCollectionName).update(ownOup.id, {
          orgId: ownOup.orgId,
          userId: ownOup.userId,
          ...organisationUserPermissionsPayloadBuilder.forUpdateData({ role: "standard" }),
        }),
      ).rejects.toThrow();
    };

    const approvedOrgAdminPb = createPbConnection();
    const approvedOrgAdminPayload = userPayloadBuilder.forCreateRandomData();
    const approvedOrgAdminRecord = await approvedOrgAdminPb
      .collection(usersCollectionName)
      .create(approvedOrgAdminPayload);
    await approvedOrgAdminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedOrgAdminPayload.email, approvedOrgAdminPayload.password);
    await tryUpdateOwn({
      actorPb: approvedOrgAdminPb,
      actorUserId: approvedOrgAdminRecord.id,
      status: "approved",
    });

    const pendingOrgAdminPb = createPbConnection();
    const pendingOrgAdminPayload = userPayloadBuilder.forCreateRandomData();
    const pendingOrgAdminRecord = await pendingOrgAdminPb
      .collection(usersCollectionName)
      .create(pendingOrgAdminPayload);
    await pendingOrgAdminPb
      .collection(usersCollectionName)
      .authWithPassword(pendingOrgAdminPayload.email, pendingOrgAdminPayload.password);
    await tryUpdateOwn({
      actorPb: pendingOrgAdminPb,
      actorUserId: pendingOrgAdminRecord.id,
      status: "pending",
    });

    const blockedOrgAdminPb = createPbConnection();
    const blockedOrgAdminPayload = userPayloadBuilder.forCreateRandomData();
    const blockedOrgAdminRecord = await blockedOrgAdminPb
      .collection(usersCollectionName)
      .create(blockedOrgAdminPayload);
    await blockedOrgAdminPb
      .collection(usersCollectionName)
      .authWithPassword(blockedOrgAdminPayload.email, blockedOrgAdminPayload.password);
    await tryUpdateOwn({
      actorPb: blockedOrgAdminPb,
      actorUserId: blockedOrgAdminRecord.id,
      status: "blocked",
    });
  });

  it("UPP-OUP-UPDATE-OWN-02 — Reject update as any organisation standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const tryUpdateOwn = async (p: {
      actorPb: PocketBase;
      actorUserId: string;
      status: "approved" | "pending" | "blocked";
    }) => {
      const ownOup = await superadminUserPb
        .collection(organisationUserPermissionsCollectionName)
        .create(
          organisationUserPermissionsPayloadBuilder.forCreateData({
            orgId: organisationRecord.id,
            userId: p.actorUserId,
            role: "standard",
            status: p.status,
          }),
        );

      await expect(
        p.actorPb.collection(organisationUserPermissionsCollectionName).update(ownOup.id, {
          orgId: ownOup.orgId,
          userId: ownOup.userId,
          ...organisationUserPermissionsPayloadBuilder.forUpdateData({ role: "admin" }),
        }),
      ).rejects.toThrow();
    };

    const approvedOrgStandardPb = createPbConnection();
    const approvedOrgStandardPayload = userPayloadBuilder.forCreateRandomData();
    const approvedOrgStandardRecord = await approvedOrgStandardPb
      .collection(usersCollectionName)
      .create(approvedOrgStandardPayload);
    await approvedOrgStandardPb
      .collection(usersCollectionName)
      .authWithPassword(
        approvedOrgStandardPayload.email,
        approvedOrgStandardPayload.password,
      );
    await tryUpdateOwn({
      actorPb: approvedOrgStandardPb,
      actorUserId: approvedOrgStandardRecord.id,
      status: "approved",
    });

    const pendingOrgStandardPb = createPbConnection();
    const pendingOrgStandardPayload = userPayloadBuilder.forCreateRandomData();
    const pendingOrgStandardRecord = await pendingOrgStandardPb
      .collection(usersCollectionName)
      .create(pendingOrgStandardPayload);
    await pendingOrgStandardPb
      .collection(usersCollectionName)
      .authWithPassword(
        pendingOrgStandardPayload.email,
        pendingOrgStandardPayload.password,
      );
    await tryUpdateOwn({
      actorPb: pendingOrgStandardPb,
      actorUserId: pendingOrgStandardRecord.id,
      status: "pending",
    });

    const blockedOrgStandardPb = createPbConnection();
    const blockedOrgStandardPayload = userPayloadBuilder.forCreateRandomData();
    const blockedOrgStandardRecord = await blockedOrgStandardPb
      .collection(usersCollectionName)
      .create(blockedOrgStandardPayload);
    await blockedOrgStandardPb
      .collection(usersCollectionName)
      .authWithPassword(
        blockedOrgStandardPayload.email,
        blockedOrgStandardPayload.password,
      );
    await tryUpdateOwn({
      actorPb: blockedOrgStandardPb,
      actorUserId: blockedOrgStandardRecord.id,
      status: "blocked",
    });
  });
});