/** UPP-OUP-DELETE-*: approved superadmin and approved org admin may delete another user's organisationUserPermissions row in the org. */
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
  globalUserPermissionsCollectionName,
  globalUserPermissionsPayloadBuilder,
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
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionDelete;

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

  it("UPP-OUP-DELETE-GLOBAL-01 — Reject delete as pending superadmin user", async () => {
    const bootstrapSuperadminPb = createPbConnection();
    const bootstrapSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapSuperadminPb.collection(usersCollectionName).create(bootstrapSuperadminPayload);
    await bootstrapSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapSuperadminPayload.email, bootstrapSuperadminPayload.password);

    const organisationRecord = await bootstrapSuperadminPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const pendingSuperadminPb = createPbConnection();
    const pendingSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    const pendingSuperadminRecord = await pendingSuperadminPb
      .collection(usersCollectionName)
      .create(pendingSuperadminPayload);
    await pendingSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(pendingSuperadminPayload.email, pendingSuperadminPayload.password);

    await bootstrapSuperadminPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: pendingSuperadminRecord.id,
        role: "superadmin",
        status: "pending",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOupRecord = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    await expect(
      pendingSuperadminPb
        .collection(organisationUserPermissionsCollectionName)
        .delete(targetOupRecord.id),
    ).rejects.toThrow();
  });

  it("UPP-OUP-DELETE-GLOBAL-02 — Allow delete as approved superadmin user", async () => {
    const bootstrapSuperadminPb = createPbConnection();
    const bootstrapSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapSuperadminPb.collection(usersCollectionName).create(bootstrapSuperadminPayload);
    await bootstrapSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapSuperadminPayload.email, bootstrapSuperadminPayload.password);

    const organisationRecord = await bootstrapSuperadminPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOupRecord = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    const deleted = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .delete(targetOupRecord.id);
    expect(deleted).toBe(true);
  });

  it("UPP-OUP-DELETE-GLOBAL-03 — Reject delete as blocked superadmin user", async () => {
    const bootstrapSuperadminPb = createPbConnection();
    const bootstrapSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapSuperadminPb.collection(usersCollectionName).create(bootstrapSuperadminPayload);
    await bootstrapSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapSuperadminPayload.email, bootstrapSuperadminPayload.password);

    const organisationRecord = await bootstrapSuperadminPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const blockedSuperadminPb = createPbConnection();
    const blockedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    const blockedSuperadminRecord = await blockedSuperadminPb
      .collection(usersCollectionName)
      .create(blockedSuperadminPayload);
    await blockedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(blockedSuperadminPayload.email, blockedSuperadminPayload.password);

    await bootstrapSuperadminPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: blockedSuperadminRecord.id,
        role: "superadmin",
        status: "blocked",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOupRecord = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    await expect(
      blockedSuperadminPb
        .collection(organisationUserPermissionsCollectionName)
        .delete(targetOupRecord.id),
    ).rejects.toThrow();
  });

  it("UPP-OUP-DELETE-GLOBAL-04 — Reject delete as pending global admin user", async () => {
    const bootstrapSuperadminPb = createPbConnection();
    const bootstrapSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapSuperadminPb.collection(usersCollectionName).create(bootstrapSuperadminPayload);
    await bootstrapSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapSuperadminPayload.email, bootstrapSuperadminPayload.password);

    const organisationRecord = await bootstrapSuperadminPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const adminUserPb = createPbConnection();
    const adminUserPayload = userPayloadBuilder.forCreateRandomData();
    const adminUserRecord = await adminUserPb.collection(usersCollectionName).create(adminUserPayload);
    await adminUserPb
      .collection(usersCollectionName)
      .authWithPassword(adminUserPayload.email, adminUserPayload.password);

    await bootstrapSuperadminPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: adminUserRecord.id,
        role: "admin",
        status: "pending",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOupRecord = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    await expect(
      adminUserPb.collection(organisationUserPermissionsCollectionName).delete(targetOupRecord.id),
    ).rejects.toThrow();
  });

  it("UPP-OUP-DELETE-GLOBAL-05 — Reject delete as approved global admin user", async () => {
    const bootstrapSuperadminPb = createPbConnection();
    const bootstrapSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapSuperadminPb.collection(usersCollectionName).create(bootstrapSuperadminPayload);
    await bootstrapSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapSuperadminPayload.email, bootstrapSuperadminPayload.password);

    const organisationRecord = await bootstrapSuperadminPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const adminUserPb = createPbConnection();
    const adminUserPayload = userPayloadBuilder.forCreateRandomData();
    const adminUserRecord = await adminUserPb.collection(usersCollectionName).create(adminUserPayload);
    await adminUserPb
      .collection(usersCollectionName)
      .authWithPassword(adminUserPayload.email, adminUserPayload.password);

    await bootstrapSuperadminPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: adminUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOupRecord = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    await expect(
      adminUserPb.collection(organisationUserPermissionsCollectionName).delete(targetOupRecord.id),
    ).rejects.toThrow();
  });

  it("UPP-OUP-DELETE-GLOBAL-06 — Reject delete as blocked global admin user", async () => {
    const bootstrapSuperadminPb = createPbConnection();
    const bootstrapSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapSuperadminPb.collection(usersCollectionName).create(bootstrapSuperadminPayload);
    await bootstrapSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapSuperadminPayload.email, bootstrapSuperadminPayload.password);

    const organisationRecord = await bootstrapSuperadminPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const adminUserPb = createPbConnection();
    const adminUserPayload = userPayloadBuilder.forCreateRandomData();
    const adminUserRecord = await adminUserPb.collection(usersCollectionName).create(adminUserPayload);
    await adminUserPb
      .collection(usersCollectionName)
      .authWithPassword(adminUserPayload.email, adminUserPayload.password);

    await bootstrapSuperadminPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: adminUserRecord.id,
        role: "admin",
        status: "blocked",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOupRecord = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    await expect(
      adminUserPb.collection(organisationUserPermissionsCollectionName).delete(targetOupRecord.id),
    ).rejects.toThrow();
  });

  it("UPP-OUP-DELETE-GLOBAL-07 — Reject delete as pending global standard user", async () => {
    const bootstrapSuperadminPb = createPbConnection();
    const bootstrapSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapSuperadminPb.collection(usersCollectionName).create(bootstrapSuperadminPayload);
    await bootstrapSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapSuperadminPayload.email, bootstrapSuperadminPayload.password);

    const organisationRecord = await bootstrapSuperadminPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const standardUserPb = createPbConnection();
    const standardUserPayload = userPayloadBuilder.forCreateRandomData();
    const standardUserRecord = await standardUserPb
      .collection(usersCollectionName)
      .create(standardUserPayload);
    await standardUserPb
      .collection(usersCollectionName)
      .authWithPassword(standardUserPayload.email, standardUserPayload.password);

    await bootstrapSuperadminPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: standardUserRecord.id,
        role: "standard",
        status: "pending",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOupRecord = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    await expect(
      standardUserPb
        .collection(organisationUserPermissionsCollectionName)
        .delete(targetOupRecord.id),
    ).rejects.toThrow();
  });

  it("UPP-OUP-DELETE-GLOBAL-08 — Reject delete as approved global standard user", async () => {
    const bootstrapSuperadminPb = createPbConnection();
    const bootstrapSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapSuperadminPb.collection(usersCollectionName).create(bootstrapSuperadminPayload);
    await bootstrapSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapSuperadminPayload.email, bootstrapSuperadminPayload.password);

    const organisationRecord = await bootstrapSuperadminPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const standardUserPb = createPbConnection();
    const standardUserPayload = userPayloadBuilder.forCreateRandomData();
    const standardUserRecord = await standardUserPb
      .collection(usersCollectionName)
      .create(standardUserPayload);
    await standardUserPb
      .collection(usersCollectionName)
      .authWithPassword(standardUserPayload.email, standardUserPayload.password);

    await bootstrapSuperadminPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: standardUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOupRecord = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    await expect(
      standardUserPb
        .collection(organisationUserPermissionsCollectionName)
        .delete(targetOupRecord.id),
    ).rejects.toThrow();
  });

  it("UPP-OUP-DELETE-GLOBAL-09 — Reject delete as blocked global standard user", async () => {
    const bootstrapSuperadminPb = createPbConnection();
    const bootstrapSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapSuperadminPb.collection(usersCollectionName).create(bootstrapSuperadminPayload);
    await bootstrapSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapSuperadminPayload.email, bootstrapSuperadminPayload.password);

    const organisationRecord = await bootstrapSuperadminPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const standardUserPb = createPbConnection();
    const standardUserPayload = userPayloadBuilder.forCreateRandomData();
    const standardUserRecord = await standardUserPb
      .collection(usersCollectionName)
      .create(standardUserPayload);
    await standardUserPb
      .collection(usersCollectionName)
      .authWithPassword(standardUserPayload.email, standardUserPayload.password);

    await bootstrapSuperadminPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: standardUserRecord.id,
        role: "standard",
        status: "blocked",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOupRecord = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    await expect(
      standardUserPb
        .collection(organisationUserPermissionsCollectionName)
        .delete(targetOupRecord.id),
    ).rejects.toThrow();
  });

  it("UPP-OUP-DELETE-MEMBER-01 — Reject delete as pending organisation admin user", async () => {
    const bootstrapSuperadminPb = createPbConnection();
    const bootstrapSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapSuperadminPb.collection(usersCollectionName).create(bootstrapSuperadminPayload);
    await bootstrapSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapSuperadminPayload.email, bootstrapSuperadminPayload.password);

    const organisationRecord = await bootstrapSuperadminPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const orgAdminPb = createPbConnection();
    const orgAdminPayload = userPayloadBuilder.forCreateRandomData();
    const orgAdminRecord = await orgAdminPb.collection(usersCollectionName).create(orgAdminPayload);
    await orgAdminPb
      .collection(usersCollectionName)
      .authWithPassword(orgAdminPayload.email, orgAdminPayload.password);

    await bootstrapSuperadminPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: orgAdminRecord.id,
        role: "admin",
        status: "pending",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOupRecord = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    await expect(
      orgAdminPb.collection(organisationUserPermissionsCollectionName).delete(targetOupRecord.id),
    ).rejects.toThrow();
  });

  it("UPP-OUP-DELETE-MEMBER-02 — Allow delete as approved organisation admin user", async () => {
    const bootstrapSuperadminPb = createPbConnection();
    const bootstrapSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapSuperadminPb.collection(usersCollectionName).create(bootstrapSuperadminPayload);
    await bootstrapSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapSuperadminPayload.email, bootstrapSuperadminPayload.password);

    const organisationRecord = await bootstrapSuperadminPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const orgAdminPb = createPbConnection();
    const orgAdminPayload = userPayloadBuilder.forCreateRandomData();
    const orgAdminRecord = await orgAdminPb.collection(usersCollectionName).create(orgAdminPayload);
    await orgAdminPb
      .collection(usersCollectionName)
      .authWithPassword(orgAdminPayload.email, orgAdminPayload.password);

    await bootstrapSuperadminPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: orgAdminRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOupRecord = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    const deleted = await orgAdminPb
      .collection(organisationUserPermissionsCollectionName)
      .delete(targetOupRecord.id);
    expect(deleted).toBe(true);
  });

  it("UPP-OUP-DELETE-MEMBER-03 — Reject delete as blocked organisation admin user", async () => {
    const bootstrapSuperadminPb = createPbConnection();
    const bootstrapSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapSuperadminPb.collection(usersCollectionName).create(bootstrapSuperadminPayload);
    await bootstrapSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapSuperadminPayload.email, bootstrapSuperadminPayload.password);

    const organisationRecord = await bootstrapSuperadminPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const orgAdminPb = createPbConnection();
    const orgAdminPayload = userPayloadBuilder.forCreateRandomData();
    const orgAdminRecord = await orgAdminPb.collection(usersCollectionName).create(orgAdminPayload);
    await orgAdminPb
      .collection(usersCollectionName)
      .authWithPassword(orgAdminPayload.email, orgAdminPayload.password);

    await bootstrapSuperadminPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: orgAdminRecord.id,
        role: "admin",
        status: "blocked",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOupRecord = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    await expect(
      orgAdminPb.collection(organisationUserPermissionsCollectionName).delete(targetOupRecord.id),
    ).rejects.toThrow();
  });

  it("UPP-OUP-DELETE-MEMBER-04 — Reject delete as pending organisation standard user", async () => {
    const bootstrapSuperadminPb = createPbConnection();
    const bootstrapSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapSuperadminPb.collection(usersCollectionName).create(bootstrapSuperadminPayload);
    await bootstrapSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapSuperadminPayload.email, bootstrapSuperadminPayload.password);

    const organisationRecord = await bootstrapSuperadminPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const orgStandardPb = createPbConnection();
    const orgStandardPayload = userPayloadBuilder.forCreateRandomData();
    const orgStandardRecord = await orgStandardPb
      .collection(usersCollectionName)
      .create(orgStandardPayload);
    await orgStandardPb
      .collection(usersCollectionName)
      .authWithPassword(orgStandardPayload.email, orgStandardPayload.password);

    await bootstrapSuperadminPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: orgStandardRecord.id,
        role: "standard",
        status: "pending",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOupRecord = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    await expect(
      orgStandardPb
        .collection(organisationUserPermissionsCollectionName)
        .delete(targetOupRecord.id),
    ).rejects.toThrow();
  });

  it("UPP-OUP-DELETE-MEMBER-05 — Reject delete as approved organisation standard user", async () => {
    const bootstrapSuperadminPb = createPbConnection();
    const bootstrapSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapSuperadminPb.collection(usersCollectionName).create(bootstrapSuperadminPayload);
    await bootstrapSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapSuperadminPayload.email, bootstrapSuperadminPayload.password);

    const organisationRecord = await bootstrapSuperadminPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const orgStandardPb = createPbConnection();
    const orgStandardPayload = userPayloadBuilder.forCreateRandomData();
    const orgStandardRecord = await orgStandardPb
      .collection(usersCollectionName)
      .create(orgStandardPayload);
    await orgStandardPb
      .collection(usersCollectionName)
      .authWithPassword(orgStandardPayload.email, orgStandardPayload.password);

    await bootstrapSuperadminPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: orgStandardRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOupRecord = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    await expect(
      orgStandardPb
        .collection(organisationUserPermissionsCollectionName)
        .delete(targetOupRecord.id),
    ).rejects.toThrow();
  });

  it("UPP-OUP-DELETE-MEMBER-06 — Reject delete as blocked organisation standard user", async () => {
    const bootstrapSuperadminPb = createPbConnection();
    const bootstrapSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapSuperadminPb.collection(usersCollectionName).create(bootstrapSuperadminPayload);
    await bootstrapSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapSuperadminPayload.email, bootstrapSuperadminPayload.password);

    const organisationRecord = await bootstrapSuperadminPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const orgStandardPb = createPbConnection();
    const orgStandardPayload = userPayloadBuilder.forCreateRandomData();
    const orgStandardRecord = await orgStandardPb
      .collection(usersCollectionName)
      .create(orgStandardPayload);
    await orgStandardPb
      .collection(usersCollectionName)
      .authWithPassword(orgStandardPayload.email, orgStandardPayload.password);

    await bootstrapSuperadminPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: orgStandardRecord.id,
        role: "standard",
        status: "blocked",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOupRecord = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    await expect(
      orgStandardPb
        .collection(organisationUserPermissionsCollectionName)
        .delete(targetOupRecord.id),
    ).rejects.toThrow();
  });

  it("UPP-OUP-DELETE-NON-MEMBER-01 — Reject delete as any any user", async () => {
    const bootstrapSuperadminPb = createPbConnection();
    const bootstrapSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapSuperadminPb.collection(usersCollectionName).create(bootstrapSuperadminPayload);
    await bootstrapSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapSuperadminPayload.email, bootstrapSuperadminPayload.password);

    const organisationRecord = await bootstrapSuperadminPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const nonMemberPb = createPbConnection();
    const nonMemberPayload = userPayloadBuilder.forCreateRandomData();
    await nonMemberPb.collection(usersCollectionName).create(nonMemberPayload);
    await nonMemberPb
      .collection(usersCollectionName)
      .authWithPassword(nonMemberPayload.email, nonMemberPayload.password);

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOupRecord = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    await expect(
      nonMemberPb.collection(organisationUserPermissionsCollectionName).delete(targetOupRecord.id),
    ).rejects.toThrow();
  });
});