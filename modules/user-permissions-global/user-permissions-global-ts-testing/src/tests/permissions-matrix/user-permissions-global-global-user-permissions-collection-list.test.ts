/** UPP-GUP-LIST-OTHER-*: only approved global superadmin may list globalUserPermissions (not own-only). */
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
} from "@repo/user-permissions-global-pb-ts-helpers";
import {
  superusersCollectionName,
  userPayloadBuilder,
  usersCollectionName,
  PocketBase,
} from "@repo/pocketbase-ts-helpers";
import fse from "fs-extra";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { sourceTestBuildDirPath } from "../_testConstants";
import { userPermissionsGlobalMatrixTestsMetadata } from "./_userPermissionsGlobalMatrixTestsMetadata";

const testMetadata =
  userPermissionsGlobalMatrixTestsMetadata.userPermissionsGlobalMatrixGlobalUserPermissionsCollectionList;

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

  it("UPP-GUP-LIST-OTHER-01 — Allow list as approved global superadmin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    const superadminUserRecord = await superadminUserPb
      .collection(usersCollectionName)
      .create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

    const superuserPb = createPbConnection();
        await superuserPb
          .collection(superusersCollectionName)
          .authWithPassword(superuserEmail, superuserPassword);
        await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await superadminUserPb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetUserRecord.id)).toBe(true);
    expect(list.some((row) => row.userId === superadminUserRecord.id)).toBe(false);
    expect(list.length).toBeGreaterThanOrEqual(1);
  });

  it("UPP-GUP-LIST-OTHER-02 — Reject list as pending global superadmin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const pendingSuperadminUserPb = createPbConnection();
    const pendingSuperadminUserPayload = userPayloadBuilder.forCreateRandomData();
    const pendingSuperadminUserRecord = await pendingSuperadminUserPb
      .collection(usersCollectionName)
      .create(pendingSuperadminUserPayload);
    await pendingSuperadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        pendingSuperadminUserPayload.email,
        pendingSuperadminUserPayload.password,
      );

    const superuserPb = createPbConnection();
        await superuserPb
          .collection(superusersCollectionName)
          .authWithPassword(superuserEmail, superuserPassword);
        await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: pendingSuperadminUserRecord.id,
        role: "superadmin",
        status: "pending",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

        await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await pendingSuperadminUserPb
      .collection(globalUserPermissionsCollectionName)
      .getFullList();
    expect(list.some((row) => row.userId === targetUserRecord.id)).toBe(false);
    expect(list.some((row) => row.userId === pendingSuperadminUserRecord.id)).toBe(false);
  });

  it("UPP-GUP-LIST-OTHER-03 — Reject list as blocked global superadmin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const blockedSuperadminUserPb = createPbConnection();
    const blockedSuperadminUserPayload = userPayloadBuilder.forCreateRandomData();
    const blockedSuperadminUserRecord = await blockedSuperadminUserPb
      .collection(usersCollectionName)
      .create(blockedSuperadminUserPayload);
    await blockedSuperadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        blockedSuperadminUserPayload.email,
        blockedSuperadminUserPayload.password,
      );

    const superuserPb = createPbConnection();
        await superuserPb
          .collection(superusersCollectionName)
          .authWithPassword(superuserEmail, superuserPassword);
        await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: blockedSuperadminUserRecord.id,
        role: "superadmin",
        status: "blocked",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

        await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await blockedSuperadminUserPb
      .collection(globalUserPermissionsCollectionName)
      .getFullList();
    expect(list.some((row) => row.userId === targetUserRecord.id)).toBe(false);
    expect(list.some((row) => row.userId === blockedSuperadminUserRecord.id)).toBe(false);
  });

  it("UPP-GUP-LIST-OTHER-04 — Reject list as pending global admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const adminUserPb = createPbConnection();
    const adminUserPayload = userPayloadBuilder.forCreateRandomData();
    const adminUserRecord = await adminUserPb
      .collection(usersCollectionName)
      .create(adminUserPayload);
    await adminUserPb
      .collection(usersCollectionName)
      .authWithPassword(adminUserPayload.email, adminUserPayload.password);

    const superuserPb = createPbConnection();
        await superuserPb
          .collection(superusersCollectionName)
          .authWithPassword(superuserEmail, superuserPassword);
        await superuserPb.collection(globalUserPermissionsCollectionName).create(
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
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

        await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await adminUserPb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetUserRecord.id)).toBe(false);
    expect(list.some((row) => row.userId === adminUserRecord.id)).toBe(false);
  });

  it("UPP-GUP-LIST-OTHER-05 — Reject list as approved global admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const adminUserPb = createPbConnection();
    const adminUserPayload = userPayloadBuilder.forCreateRandomData();
    const adminUserRecord = await adminUserPb
      .collection(usersCollectionName)
      .create(adminUserPayload);
    await adminUserPb
      .collection(usersCollectionName)
      .authWithPassword(adminUserPayload.email, adminUserPayload.password);

    const superuserPb = createPbConnection();
        await superuserPb
          .collection(superusersCollectionName)
          .authWithPassword(superuserEmail, superuserPassword);
        await superuserPb.collection(globalUserPermissionsCollectionName).create(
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
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

        await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await adminUserPb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetUserRecord.id)).toBe(false);
    expect(list.some((row) => row.userId === adminUserRecord.id)).toBe(false);
  });

  it("UPP-GUP-LIST-OTHER-06 — Reject list as blocked global admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const adminUserPb = createPbConnection();
    const adminUserPayload = userPayloadBuilder.forCreateRandomData();
    const adminUserRecord = await adminUserPb
      .collection(usersCollectionName)
      .create(adminUserPayload);
    await adminUserPb
      .collection(usersCollectionName)
      .authWithPassword(adminUserPayload.email, adminUserPayload.password);

    const superuserPb = createPbConnection();
        await superuserPb
          .collection(superusersCollectionName)
          .authWithPassword(superuserEmail, superuserPassword);
        await superuserPb.collection(globalUserPermissionsCollectionName).create(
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
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

        await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await adminUserPb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetUserRecord.id)).toBe(false);
    expect(list.some((row) => row.userId === adminUserRecord.id)).toBe(false);
  });

  it("UPP-GUP-LIST-OTHER-07 — Reject list as pending global standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const standardUserPb = createPbConnection();
    const standardUserPayload = userPayloadBuilder.forCreateRandomData();
    const standardUserRecord = await standardUserPb
      .collection(usersCollectionName)
      .create(standardUserPayload);
    await standardUserPb
      .collection(usersCollectionName)
      .authWithPassword(standardUserPayload.email, standardUserPayload.password);

    const superuserPb = createPbConnection();
        await superuserPb
          .collection(superusersCollectionName)
          .authWithPassword(superuserEmail, superuserPassword);
        await superuserPb.collection(globalUserPermissionsCollectionName).create(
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
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

        await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await standardUserPb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetUserRecord.id)).toBe(false);
    expect(list.some((row) => row.userId === standardUserRecord.id)).toBe(false);
  });

  it("UPP-GUP-LIST-OTHER-08 — Reject list as approved global standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const standardUserPb = createPbConnection();
    const standardUserPayload = userPayloadBuilder.forCreateRandomData();
    const standardUserRecord = await standardUserPb
      .collection(usersCollectionName)
      .create(standardUserPayload);
    await standardUserPb
      .collection(usersCollectionName)
      .authWithPassword(standardUserPayload.email, standardUserPayload.password);

    const superuserPb = createPbConnection();
        await superuserPb
          .collection(superusersCollectionName)
          .authWithPassword(superuserEmail, superuserPassword);
        await superuserPb.collection(globalUserPermissionsCollectionName).create(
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
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

        await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await standardUserPb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetUserRecord.id)).toBe(false);
    expect(list.some((row) => row.userId === standardUserRecord.id)).toBe(false);
  });

  it("UPP-GUP-LIST-OTHER-09 — Reject list as blocked global standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const standardUserPb = createPbConnection();
    const standardUserPayload = userPayloadBuilder.forCreateRandomData();
    const standardUserRecord = await standardUserPb
      .collection(usersCollectionName)
      .create(standardUserPayload);
    await standardUserPb
      .collection(usersCollectionName)
      .authWithPassword(standardUserPayload.email, standardUserPayload.password);

    const superuserPb = createPbConnection();
        await superuserPb
          .collection(superusersCollectionName)
          .authWithPassword(superuserEmail, superuserPassword);
        await superuserPb.collection(globalUserPermissionsCollectionName).create(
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
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

        await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await standardUserPb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetUserRecord.id)).toBe(false);
    expect(list.some((row) => row.userId === standardUserRecord.id)).toBe(false);
  });
});