/** UPP-USR-*: planned `users` collection rules (see pokkit-db-permissions spec — future superadmin extension). */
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
import { testsContext } from "../_testsContext";

const testMetadata = testsContext.userPermissionsMatrixUsersCollectionPermissions;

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

  it("UPP-USR-CREATE-PLANNED-01 — Allow create as pending superadmin user", async () => {
    const approvedSuperadminPb = createPbConnection();
    const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await approvedSuperadminPb.collection(usersCollectionName).create(approvedSuperadminPayload);
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

    const pendingSuperadminPb = createPbConnection();
    const pendingSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    const pendingSuperadminRecord = await pendingSuperadminPb
      .collection(usersCollectionName)
      .create(pendingSuperadminPayload);
    await pendingSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(pendingSuperadminPayload.email, pendingSuperadminPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: pendingSuperadminRecord.id,
        role: "superadmin",
        status: "pending",
      }),
    );

    const newUserPayload = userPayloadBuilder.forCreateRandomData();
    const created = await pendingSuperadminPb
      .collection(usersCollectionName)
      .create(newUserPayload);
    expect(created.id).toBeTruthy();
    const emailVerifySuperuserPb = createPbConnection();
    await emailVerifySuperuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    const createdRecord = await emailVerifySuperuserPb
      .collection(usersCollectionName)
      .getOne(created.id);
    expect(createdRecord.email).toBe(newUserPayload.email);
  });

  it("UPP-USR-VIEW-PLANNED-01 — Default view as pending superadmin user", async () => {
    const approvedSuperadminPb = createPbConnection();
    const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await approvedSuperadminPb.collection(usersCollectionName).create(approvedSuperadminPayload);
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

    const pendingSuperadminPb = createPbConnection();
    const pendingSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    const pendingSuperadminRecord = await pendingSuperadminPb
      .collection(usersCollectionName)
      .create(pendingSuperadminPayload);
    await pendingSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(pendingSuperadminPayload.email, pendingSuperadminPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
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

    const own = await pendingSuperadminPb
      .collection(usersCollectionName)
      .getOne(pendingSuperadminRecord.id);
    expect(own.id).toBe(pendingSuperadminRecord.id);

    await expect(
      pendingSuperadminPb.collection(usersCollectionName).getOne(targetUserRecord.id),
    ).rejects.toThrow();
  });

  it("UPP-USR-LIST-PLANNED-01 — Default list as pending superadmin user", async () => {
    const approvedSuperadminPb = createPbConnection();
    const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await approvedSuperadminPb.collection(usersCollectionName).create(approvedSuperadminPayload);
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

    const pendingSuperadminPb = createPbConnection();
    const pendingSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    const pendingSuperadminRecord = await pendingSuperadminPb
      .collection(usersCollectionName)
      .create(pendingSuperadminPayload);
    await pendingSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(pendingSuperadminPayload.email, pendingSuperadminPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: pendingSuperadminRecord.id,
        role: "superadmin",
        status: "pending",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    await targetUserPb.collection(usersCollectionName).create(targetUserPayload);

    const listed = await pendingSuperadminPb.collection(usersCollectionName).getFullList();
    expect(listed.map((r) => r.id)).toEqual([pendingSuperadminRecord.id]);
  });

  it("UPP-USR-UPDATE-PLANNED-01 — Reject update as pending superadmin user", async () => {
    const approvedSuperadminPb = createPbConnection();
    const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await approvedSuperadminPb.collection(usersCollectionName).create(approvedSuperadminPayload);
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

    const pendingSuperadminPb = createPbConnection();
    const pendingSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    const pendingSuperadminRecord = await pendingSuperadminPb
      .collection(usersCollectionName)
      .create(pendingSuperadminPayload);
    await pendingSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(pendingSuperadminPayload.email, pendingSuperadminPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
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

    await expect(
      pendingSuperadminPb
        .collection(usersCollectionName)
        .update(targetUserRecord.id, { name: "updated-by-pending-superadmin" }),
    ).rejects.toThrow();
  });

  it("UPP-USR-DELETE-PLANNED-01 — Reject delete as pending superadmin user", async () => {
    const approvedSuperadminPb = createPbConnection();
    const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await approvedSuperadminPb.collection(usersCollectionName).create(approvedSuperadminPayload);
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

    const pendingSuperadminPb = createPbConnection();
    const pendingSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    const pendingSuperadminRecord = await pendingSuperadminPb
      .collection(usersCollectionName)
      .create(pendingSuperadminPayload);
    await pendingSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(pendingSuperadminPayload.email, pendingSuperadminPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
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

    await expect(
      pendingSuperadminPb.collection(usersCollectionName).delete(targetUserRecord.id),
    ).rejects.toThrow();
  });

  it("UPP-USR-CREATE-PLANNED-02 — Allow create as approved superadmin user", async () => {
    const approvedSuperadminPb = createPbConnection();
    const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await approvedSuperadminPb.collection(usersCollectionName).create(approvedSuperadminPayload);
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

    const newUserPayload = userPayloadBuilder.forCreateRandomData();
    const created = await approvedSuperadminPb
      .collection(usersCollectionName)
      .create(newUserPayload);
    expect(created.id).toBeTruthy();
    const emailVerifySuperuserPb = createPbConnection();
    await emailVerifySuperuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    const createdRecord = await emailVerifySuperuserPb
      .collection(usersCollectionName)
      .getOne(created.id);
    expect(createdRecord.email).toBe(newUserPayload.email);
  });

  it("UPP-USR-VIEW-PLANNED-02 — Default view as approved superadmin user", async () => {
    const approvedSuperadminPb = createPbConnection();
    const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    const approvedSuperadminRecord = await approvedSuperadminPb
      .collection(usersCollectionName)
      .create(approvedSuperadminPayload);
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const own = await approvedSuperadminPb
      .collection(usersCollectionName)
      .getOne(approvedSuperadminRecord.id);
    expect(own.id).toBe(approvedSuperadminRecord.id);

    await expect(
      approvedSuperadminPb.collection(usersCollectionName).getOne(targetUserRecord.id),
    ).rejects.toThrow();
  });

  it("UPP-USR-LIST-PLANNED-02 — Default list as approved superadmin user", async () => {
    const approvedSuperadminPb = createPbConnection();
    const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    const approvedSuperadminRecord = await approvedSuperadminPb
      .collection(usersCollectionName)
      .create(approvedSuperadminPayload);
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    await targetUserPb.collection(usersCollectionName).create(targetUserPayload);

    const listed = await approvedSuperadminPb.collection(usersCollectionName).getFullList();
    expect(listed.map((r) => r.id)).toEqual([approvedSuperadminRecord.id]);
  });

  it("UPP-USR-UPDATE-PLANNED-02 — Reject update as approved superadmin user", async () => {
    const approvedSuperadminPb = createPbConnection();
    const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await approvedSuperadminPb.collection(usersCollectionName).create(approvedSuperadminPayload);
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    await expect(
      approvedSuperadminPb
        .collection(usersCollectionName)
        .update(targetUserRecord.id, { name: "updated-by-approved-superadmin" }),
    ).rejects.toThrow();
  });

  it("UPP-USR-DELETE-PLANNED-02 — Reject delete as approved superadmin user", async () => {
    const approvedSuperadminPb = createPbConnection();
    const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await approvedSuperadminPb.collection(usersCollectionName).create(approvedSuperadminPayload);
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    await expect(
      approvedSuperadminPb.collection(usersCollectionName).delete(targetUserRecord.id),
    ).rejects.toThrow();
  });

  it("UPP-USR-CREATE-PLANNED-03 — Allow create as blocked superadmin user", async () => {
    const approvedSuperadminPb = createPbConnection();
    const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await approvedSuperadminPb.collection(usersCollectionName).create(approvedSuperadminPayload);
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

    const blockedSuperadminPb = createPbConnection();
    const blockedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    const blockedSuperadminRecord = await blockedSuperadminPb
      .collection(usersCollectionName)
      .create(blockedSuperadminPayload);
    await blockedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(blockedSuperadminPayload.email, blockedSuperadminPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: blockedSuperadminRecord.id,
        role: "superadmin",
        status: "blocked",
      }),
    );

    const newUserPayload = userPayloadBuilder.forCreateRandomData();
    const created = await blockedSuperadminPb
      .collection(usersCollectionName)
      .create(newUserPayload);
    expect(created.id).toBeTruthy();
    const emailVerifySuperuserPb = createPbConnection();
    await emailVerifySuperuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    const createdRecord = await emailVerifySuperuserPb
      .collection(usersCollectionName)
      .getOne(created.id);
    expect(createdRecord.email).toBe(newUserPayload.email);
  });

  it("UPP-USR-VIEW-PLANNED-03 — Default view as blocked superadmin user", async () => {
    const approvedSuperadminPb = createPbConnection();
    const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await approvedSuperadminPb.collection(usersCollectionName).create(approvedSuperadminPayload);
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

    const blockedSuperadminPb = createPbConnection();
    const blockedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    const blockedSuperadminRecord = await blockedSuperadminPb
      .collection(usersCollectionName)
      .create(blockedSuperadminPayload);
    await blockedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(blockedSuperadminPayload.email, blockedSuperadminPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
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

    const own = await blockedSuperadminPb
      .collection(usersCollectionName)
      .getOne(blockedSuperadminRecord.id);
    expect(own.id).toBe(blockedSuperadminRecord.id);

    await expect(
      blockedSuperadminPb.collection(usersCollectionName).getOne(targetUserRecord.id),
    ).rejects.toThrow();
  });

  it("UPP-USR-LIST-PLANNED-03 — Default list as blocked superadmin user", async () => {
    const approvedSuperadminPb = createPbConnection();
    const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await approvedSuperadminPb.collection(usersCollectionName).create(approvedSuperadminPayload);
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

    const blockedSuperadminPb = createPbConnection();
    const blockedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    const blockedSuperadminRecord = await blockedSuperadminPb
      .collection(usersCollectionName)
      .create(blockedSuperadminPayload);
    await blockedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(blockedSuperadminPayload.email, blockedSuperadminPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: blockedSuperadminRecord.id,
        role: "superadmin",
        status: "blocked",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    await targetUserPb.collection(usersCollectionName).create(targetUserPayload);

    const listed = await blockedSuperadminPb.collection(usersCollectionName).getFullList();
    expect(listed.map((r) => r.id)).toEqual([blockedSuperadminRecord.id]);
  });

  it("UPP-USR-UPDATE-PLANNED-03 — Reject update as blocked superadmin user", async () => {
    const approvedSuperadminPb = createPbConnection();
    const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await approvedSuperadminPb.collection(usersCollectionName).create(approvedSuperadminPayload);
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

    const blockedSuperadminPb = createPbConnection();
    const blockedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    const blockedSuperadminRecord = await blockedSuperadminPb
      .collection(usersCollectionName)
      .create(blockedSuperadminPayload);
    await blockedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(blockedSuperadminPayload.email, blockedSuperadminPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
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

    await expect(
      blockedSuperadminPb
        .collection(usersCollectionName)
        .update(targetUserRecord.id, { name: "updated-by-blocked-superadmin" }),
    ).rejects.toThrow();
  });

  it("UPP-USR-DELETE-PLANNED-03 — Reject delete as blocked superadmin user", async () => {
    const approvedSuperadminPb = createPbConnection();
    const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await approvedSuperadminPb.collection(usersCollectionName).create(approvedSuperadminPayload);
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

    const blockedSuperadminPb = createPbConnection();
    const blockedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    const blockedSuperadminRecord = await blockedSuperadminPb
      .collection(usersCollectionName)
      .create(blockedSuperadminPayload);
    await blockedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(blockedSuperadminPayload.email, blockedSuperadminPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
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

    await expect(
      blockedSuperadminPb.collection(usersCollectionName).delete(targetUserRecord.id),
    ).rejects.toThrow();
  });

  it("UPP-USR-CREATE-PLANNED-04 — Default create as any global admin user", async () => {
    const approvedSuperadminPb = createPbConnection();
    const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await approvedSuperadminPb.collection(usersCollectionName).create(approvedSuperadminPayload);
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

    const approvedAdminPb = createPbConnection();
    const approvedAdminPayload = userPayloadBuilder.forCreateRandomData();
    const approvedAdminRecord = await approvedAdminPb
      .collection(usersCollectionName)
      .create(approvedAdminPayload);
    await approvedAdminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedAdminPayload.email, approvedAdminPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: approvedAdminRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const newUserPayload = userPayloadBuilder.forCreateRandomData();
    const created = await approvedAdminPb.collection(usersCollectionName).create(newUserPayload);
    expect(created.id).toBeTruthy();
    const emailVerifySuperuserPb = createPbConnection();
    await emailVerifySuperuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    const createdRecord = await emailVerifySuperuserPb
      .collection(usersCollectionName)
      .getOne(created.id);
    expect(createdRecord.email).toBe(newUserPayload.email);
  });

  it("UPP-USR-VIEW-PLANNED-04 — Default view as any global admin user", async () => {
    const approvedSuperadminPb = createPbConnection();
    const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await approvedSuperadminPb.collection(usersCollectionName).create(approvedSuperadminPayload);
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

    const approvedAdminPb = createPbConnection();
    const approvedAdminPayload = userPayloadBuilder.forCreateRandomData();
    const approvedAdminRecord = await approvedAdminPb
      .collection(usersCollectionName)
      .create(approvedAdminPayload);
    await approvedAdminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedAdminPayload.email, approvedAdminPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: approvedAdminRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const own = await approvedAdminPb
      .collection(usersCollectionName)
      .getOne(approvedAdminRecord.id);
    expect(own.id).toBe(approvedAdminRecord.id);

    await expect(
      approvedAdminPb.collection(usersCollectionName).getOne(targetUserRecord.id),
    ).rejects.toThrow();
  });

  it("UPP-USR-LIST-PLANNED-04 — Default list as any global admin user", async () => {
    const approvedSuperadminPb = createPbConnection();
    const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await approvedSuperadminPb.collection(usersCollectionName).create(approvedSuperadminPayload);
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

    const approvedAdminPb = createPbConnection();
    const approvedAdminPayload = userPayloadBuilder.forCreateRandomData();
    const approvedAdminRecord = await approvedAdminPb
      .collection(usersCollectionName)
      .create(approvedAdminPayload);
    await approvedAdminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedAdminPayload.email, approvedAdminPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: approvedAdminRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    await targetUserPb.collection(usersCollectionName).create(targetUserPayload);

    const listed = await approvedAdminPb.collection(usersCollectionName).getFullList();
    expect(listed.map((r) => r.id)).toEqual([approvedAdminRecord.id]);
  });

  it("UPP-USR-UPDATE-PLANNED-04 — Default update as any global admin user", async () => {
    const approvedSuperadminPb = createPbConnection();
    const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await approvedSuperadminPb.collection(usersCollectionName).create(approvedSuperadminPayload);
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

    const approvedAdminPb = createPbConnection();
    const approvedAdminPayload = userPayloadBuilder.forCreateRandomData();
    const approvedAdminRecord = await approvedAdminPb
      .collection(usersCollectionName)
      .create(approvedAdminPayload);
    await approvedAdminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedAdminPayload.email, approvedAdminPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: approvedAdminRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    await expect(
      approvedAdminPb
        .collection(usersCollectionName)
        .update(targetUserRecord.id, { name: "updated-by-admin" }),
    ).rejects.toThrow();
  });

  it("UPP-USR-DELETE-PLANNED-04 — Default delete as any global admin user", async () => {
    const approvedSuperadminPb = createPbConnection();
    const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await approvedSuperadminPb.collection(usersCollectionName).create(approvedSuperadminPayload);
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

    const approvedAdminPb = createPbConnection();
    const approvedAdminPayload = userPayloadBuilder.forCreateRandomData();
    const approvedAdminRecord = await approvedAdminPb
      .collection(usersCollectionName)
      .create(approvedAdminPayload);
    await approvedAdminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedAdminPayload.email, approvedAdminPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: approvedAdminRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    await expect(
      approvedAdminPb.collection(usersCollectionName).delete(targetUserRecord.id),
    ).rejects.toThrow();
  });

  it("UPP-USR-CREATE-PLANNED-05 — Default create as any global standard user", async () => {
    const approvedSuperadminPb = createPbConnection();
    const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await approvedSuperadminPb.collection(usersCollectionName).create(approvedSuperadminPayload);
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

    const approvedStandardPb = createPbConnection();
    const approvedStandardPayload = userPayloadBuilder.forCreateRandomData();
    const approvedStandardRecord = await approvedStandardPb
      .collection(usersCollectionName)
      .create(approvedStandardPayload);
    await approvedStandardPb
      .collection(usersCollectionName)
      .authWithPassword(approvedStandardPayload.email, approvedStandardPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: approvedStandardRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const newUserPayload = userPayloadBuilder.forCreateRandomData();
    const created = await approvedStandardPb.collection(usersCollectionName).create(newUserPayload);
    expect(created.id).toBeTruthy();
    const emailVerifySuperuserPb = createPbConnection();
    await emailVerifySuperuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    const createdRecord = await emailVerifySuperuserPb
      .collection(usersCollectionName)
      .getOne(created.id);
    expect(createdRecord.email).toBe(newUserPayload.email);
  });

  it("UPP-USR-VIEW-PLANNED-05 — Default view as any global standard user", async () => {
    const approvedSuperadminPb = createPbConnection();
    const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await approvedSuperadminPb.collection(usersCollectionName).create(approvedSuperadminPayload);
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

    const approvedStandardPb = createPbConnection();
    const approvedStandardPayload = userPayloadBuilder.forCreateRandomData();
    const approvedStandardRecord = await approvedStandardPb
      .collection(usersCollectionName)
      .create(approvedStandardPayload);
    await approvedStandardPb
      .collection(usersCollectionName)
      .authWithPassword(approvedStandardPayload.email, approvedStandardPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: approvedStandardRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const own = await approvedStandardPb
      .collection(usersCollectionName)
      .getOne(approvedStandardRecord.id);
    expect(own.id).toBe(approvedStandardRecord.id);

    await expect(
      approvedStandardPb.collection(usersCollectionName).getOne(targetUserRecord.id),
    ).rejects.toThrow();
  });

  it("UPP-USR-LIST-PLANNED-05 — Default list as any global standard user", async () => {
    const approvedSuperadminPb = createPbConnection();
    const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await approvedSuperadminPb.collection(usersCollectionName).create(approvedSuperadminPayload);
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

    const approvedStandardPb = createPbConnection();
    const approvedStandardPayload = userPayloadBuilder.forCreateRandomData();
    const approvedStandardRecord = await approvedStandardPb
      .collection(usersCollectionName)
      .create(approvedStandardPayload);
    await approvedStandardPb
      .collection(usersCollectionName)
      .authWithPassword(approvedStandardPayload.email, approvedStandardPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: approvedStandardRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    await targetUserPb.collection(usersCollectionName).create(targetUserPayload);

    const listed = await approvedStandardPb.collection(usersCollectionName).getFullList();
    expect(listed.map((r) => r.id)).toEqual([approvedStandardRecord.id]);
  });

  it("UPP-USR-UPDATE-PLANNED-05 — Default update as any global standard user", async () => {
    const approvedSuperadminPb = createPbConnection();
    const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await approvedSuperadminPb.collection(usersCollectionName).create(approvedSuperadminPayload);
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

    const approvedStandardPb = createPbConnection();
    const approvedStandardPayload = userPayloadBuilder.forCreateRandomData();
    const approvedStandardRecord = await approvedStandardPb
      .collection(usersCollectionName)
      .create(approvedStandardPayload);
    await approvedStandardPb
      .collection(usersCollectionName)
      .authWithPassword(approvedStandardPayload.email, approvedStandardPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: approvedStandardRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    await expect(
      approvedStandardPb
        .collection(usersCollectionName)
        .update(targetUserRecord.id, { name: "updated-by-standard" }),
    ).rejects.toThrow();
  });

  it("UPP-USR-DELETE-PLANNED-05 — Default delete as any global standard user", async () => {
    const approvedSuperadminPb = createPbConnection();
    const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await approvedSuperadminPb.collection(usersCollectionName).create(approvedSuperadminPayload);
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

    const approvedStandardPb = createPbConnection();
    const approvedStandardPayload = userPayloadBuilder.forCreateRandomData();
    const approvedStandardRecord = await approvedStandardPb
      .collection(usersCollectionName)
      .create(approvedStandardPayload);
    await approvedStandardPb
      .collection(usersCollectionName)
      .authWithPassword(approvedStandardPayload.email, approvedStandardPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: approvedStandardRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    await expect(
      approvedStandardPb.collection(usersCollectionName).delete(targetUserRecord.id),
    ).rejects.toThrow();
  });
});
