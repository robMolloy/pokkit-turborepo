/** UPP-OUP-UPDATE-*: organisationUserPermissions collection update permission matrix. */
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
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionUpdate;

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

  it("UPP-OUP-UPDATE-GLOBAL-01 — Reject update as pending superadmin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const updatePayload = organisationUserPermissionsPayloadBuilder.forUpdateData({ role: "standard" });

    
    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorUserRecord.id,
        role: "superadmin",
        status: "pending",
      }),
    );

    const attempt = actorUserPb
      .collection(organisationUserPermissionsCollectionName)
      .update(targetOup.id, updatePayload);

    await expect(attempt).rejects.toThrow();
    
  });

  it("UPP-OUP-UPDATE-GLOBAL-02 — Allow update as approved superadmin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const updatePayload = organisationUserPermissionsPayloadBuilder.forUpdateData({ role: "standard" });

    
    const updated = await superadminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .update(targetOup.id, updatePayload);
    expect(updated.role).toBe("standard");
    
  });

  it("UPP-OUP-UPDATE-GLOBAL-03 — Reject update as blocked superadmin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const updatePayload = organisationUserPermissionsPayloadBuilder.forUpdateData({ role: "standard" });

    
    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorUserRecord.id,
        role: "superadmin",
        status: "blocked",
      }),
    );

    const attempt = actorUserPb
      .collection(organisationUserPermissionsCollectionName)
      .update(targetOup.id, updatePayload);

    await expect(attempt).rejects.toThrow();
    
  });

  it("UPP-OUP-UPDATE-GLOBAL-04 — Reject update as pending global admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const updatePayload = organisationUserPermissionsPayloadBuilder.forUpdateData({ role: "standard" });

    
    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorUserRecord.id,
        role: "admin",
        status: "pending",
      }),
    );

    const attempt = actorUserPb
      .collection(organisationUserPermissionsCollectionName)
      .update(targetOup.id, updatePayload);

    await expect(attempt).rejects.toThrow();
    
  });

  it("UPP-OUP-UPDATE-GLOBAL-05 — Reject update as approved global admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const updatePayload = organisationUserPermissionsPayloadBuilder.forUpdateData({ role: "standard" });

    
    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const attempt = actorUserPb
      .collection(organisationUserPermissionsCollectionName)
      .update(targetOup.id, updatePayload);

    await expect(attempt).rejects.toThrow();
    
  });

  it("UPP-OUP-UPDATE-GLOBAL-06 — Reject update as blocked global admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const updatePayload = organisationUserPermissionsPayloadBuilder.forUpdateData({ role: "standard" });

    
    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorUserRecord.id,
        role: "admin",
        status: "blocked",
      }),
    );

    const attempt = actorUserPb
      .collection(organisationUserPermissionsCollectionName)
      .update(targetOup.id, updatePayload);

    await expect(attempt).rejects.toThrow();
    
  });

  it("UPP-OUP-UPDATE-GLOBAL-07 — Reject update as pending global standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const updatePayload = organisationUserPermissionsPayloadBuilder.forUpdateData({ role: "standard" });

    
    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorUserRecord.id,
        role: "standard",
        status: "pending",
      }),
    );

    const attempt = actorUserPb
      .collection(organisationUserPermissionsCollectionName)
      .update(targetOup.id, updatePayload);

    await expect(attempt).rejects.toThrow();
    
  });

  it("UPP-OUP-UPDATE-GLOBAL-08 — Reject update as approved global standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const updatePayload = organisationUserPermissionsPayloadBuilder.forUpdateData({ role: "standard" });

    
    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const attempt = actorUserPb
      .collection(organisationUserPermissionsCollectionName)
      .update(targetOup.id, updatePayload);

    await expect(attempt).rejects.toThrow();
    
  });

  it("UPP-OUP-UPDATE-GLOBAL-09 — Reject update as blocked global standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const updatePayload = organisationUserPermissionsPayloadBuilder.forUpdateData({ role: "standard" });

    
    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorUserRecord.id,
        role: "standard",
        status: "blocked",
      }),
    );

    const attempt = actorUserPb
      .collection(organisationUserPermissionsCollectionName)
      .update(targetOup.id, updatePayload);

    await expect(attempt).rejects.toThrow();
    
  });

  it("UPP-OUP-UPDATE-MEMBER-01 — Reject update as pending organisation admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: actorUserRecord.id,
        role: "admin",
        status: "pending",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const updatePayload = organisationUserPermissionsPayloadBuilder.forUpdateData({ role: "standard" });
    const attempt = actorUserPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id, {
      orgId: targetOup.orgId,
      userId: targetOup.userId,
      ...updatePayload,
    });

    await expect(attempt).rejects.toThrow();
  });

  it("UPP-OUP-UPDATE-MEMBER-02 — Allow update as approved organisation admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: actorUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const updatePayload = organisationUserPermissionsPayloadBuilder.forUpdateData({ role: "standard" });
    const attempt = actorUserPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id, {
      orgId: targetOup.orgId,
      userId: targetOup.userId,
      ...updatePayload,
    });

    const updated = await attempt;
    expect(updated.role).toBe("standard");
  });

  it("UPP-OUP-UPDATE-MEMBER-03 — Reject update as blocked organisation admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: actorUserRecord.id,
        role: "admin",
        status: "blocked",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const updatePayload = organisationUserPermissionsPayloadBuilder.forUpdateData({ role: "standard" });
    const attempt = actorUserPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id, {
      orgId: targetOup.orgId,
      userId: targetOup.userId,
      ...updatePayload,
    });

    await expect(attempt).rejects.toThrow();
  });

  it("UPP-OUP-UPDATE-MEMBER-04 — Reject update as pending organisation standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: actorUserRecord.id,
        role: "standard",
        status: "pending",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const updatePayload = organisationUserPermissionsPayloadBuilder.forUpdateData({ role: "standard" });
    const attempt = actorUserPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id, {
      orgId: targetOup.orgId,
      userId: targetOup.userId,
      ...updatePayload,
    });

    await expect(attempt).rejects.toThrow();
  });

  it("UPP-OUP-UPDATE-MEMBER-05 — Reject update as approved organisation standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: actorUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const updatePayload = organisationUserPermissionsPayloadBuilder.forUpdateData({ role: "standard" });
    const attempt = actorUserPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id, {
      orgId: targetOup.orgId,
      userId: targetOup.userId,
      ...updatePayload,
    });

    await expect(attempt).rejects.toThrow();
  });

  it("UPP-OUP-UPDATE-MEMBER-06 — Reject update as blocked organisation standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: actorUserRecord.id,
        role: "standard",
        status: "blocked",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const updatePayload = organisationUserPermissionsPayloadBuilder.forUpdateData({ role: "standard" });
    const attempt = actorUserPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id, {
      orgId: targetOup.orgId,
      userId: targetOup.userId,
      ...updatePayload,
    });

    await expect(attempt).rejects.toThrow();
  });

  it("UPP-OUP-UPDATE-NON-MEMBER-01 — Reject update as any any user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisation1Record = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());
    const organisation2Record = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const org1AdminPb = createPbConnection();
    const org1AdminPayload = userPayloadBuilder.forCreateRandomData();
    const org1AdminRecord = await org1AdminPb
      .collection(usersCollectionName)
      .create(org1AdminPayload);
    await org1AdminPb
      .collection(usersCollectionName)
      .authWithPassword(org1AdminPayload.email, org1AdminPayload.password);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisation1Record.id,
        userId: org1AdminRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const org2UserPb = createPbConnection();
    const org2UserPayload = userPayloadBuilder.forCreateRandomData();
    const org2UserRecord = await org2UserPb
      .collection(usersCollectionName)
      .create(org2UserPayload);

    const org2Oup = await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisation2Record.id,
        userId: org2UserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const updatePayload = organisationUserPermissionsPayloadBuilder.forUpdateData({ role: "standard" });
    await expect(
      org1AdminPb.collection(organisationUserPermissionsCollectionName).update(org2Oup.id, {
        orgId: org2Oup.orgId,
        userId: org2Oup.userId,
        ...updatePayload,
      }),
    ).rejects.toThrow();
  });

  it("UPP-OUP-UPDATE-IDENTITY-LOCK-01 — Reject update when userId or orgId would change on organisation user permission", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisation1Record = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());
    const organisation2Record = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const otherUserPb = createPbConnection();
    const otherUserRecord = await otherUserPb
      .collection(usersCollectionName)
      .create(userPayloadBuilder.forCreateRandomData());

    const targetOup = await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisation1Record.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const approvedOrgAdminPb = createPbConnection();
    const approvedOrgAdminPayload = userPayloadBuilder.forCreateRandomData();
    const approvedOrgAdminRecord = await approvedOrgAdminPb
      .collection(usersCollectionName)
      .create(approvedOrgAdminPayload);
    await approvedOrgAdminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedOrgAdminPayload.email, approvedOrgAdminPayload.password);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisation1Record.id,
        userId: approvedOrgAdminRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const baseUpdate = organisationUserPermissionsPayloadBuilder.forUpdateData({ role: "standard" });

    await expect(
      superadminUserPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id, {
        ...baseUpdate,
        userId: otherUserRecord.id,
      }),
    ).rejects.toThrow();

    await expect(
      superadminUserPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id, {
        ...baseUpdate,
        orgId: organisation2Record.id,
      }),
    ).rejects.toThrow();

    await expect(
      approvedOrgAdminPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id, {
        orgId: targetOup.orgId,
        userId: otherUserRecord.id,
        ...baseUpdate,
      }),
    ).rejects.toThrow();

    await expect(
      approvedOrgAdminPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id, {
        orgId: organisation2Record.id,
        userId: targetOup.userId,
        ...baseUpdate,
      }),
    ).rejects.toThrow();
  });
});
