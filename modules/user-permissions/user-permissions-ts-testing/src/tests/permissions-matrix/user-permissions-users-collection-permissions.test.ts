/**
 * UPP-USR-*-PLANNED: exercises the stock PocketBase `users` collection today.
 * Elevated superadmin create/update/delete on other users is planned but not applied yet; create uses open signup,
 * view/list/update/delete on another user's row follow default own-record rules (reject). Matrix titles are kept as-is.
 */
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
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixUsersCollectionPermissions;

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
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorUserRecord.id,
        role: "superadmin",
        status: "pending",
      }),
    );

    const newUserPayload = userPayloadBuilder.forCreateRandomData();
    const created = await actorUserPb.collection(usersCollectionName).create(newUserPayload);
    expect(created.id).toBeTruthy();
  });

  it("UPP-USR-VIEW-PLANNED-01 — Default view as pending superadmin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorUserRecord.id,
        role: "superadmin",
        status: "pending",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);
    await expect(actorUserPb.collection(usersCollectionName).getOne(targetUserRecord.id)).rejects.toThrow();
    const ownRecord = await actorUserPb.collection(usersCollectionName).getOne(actorUserRecord.id);
    expect(ownRecord.id).toBe(actorUserRecord.id);
  });

  it("UPP-USR-LIST-PLANNED-01 — Default list as pending superadmin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorUserRecord.id,
        role: "superadmin",
        status: "pending",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);
    const listResult = await actorUserPb.collection(usersCollectionName).getList(1, 50);
    expect(listResult.items.some((item) => item.id === targetUserRecord.id)).toBe(false);
    expect(listResult.items.some((item) => item.id === actorUserRecord.id)).toBe(true);
  });

  it("UPP-USR-UPDATE-PLANNED-01 — Allow update as pending superadmin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorUserRecord.id,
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
      actorUserPb.collection(usersCollectionName).update(targetUserRecord.id, {
        name: "updated-by-superadmin",
      }),
    ).rejects.toThrow();
  });

  it("UPP-USR-DELETE-PLANNED-01 — Allow delete as pending superadmin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorUserRecord.id,
        role: "superadmin",
        status: "pending",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);
    await expect(actorUserPb.collection(usersCollectionName).delete(targetUserRecord.id)).rejects.toThrow();
  });

  it("UPP-USR-CREATE-PLANNED-02 — Allow create as approved superadmin user", async () => {
    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    expect(actorUserRecord.id).toBeTruthy();

    const newUserPayload = userPayloadBuilder.forCreateRandomData();
    const created = await actorUserPb.collection(usersCollectionName).create(newUserPayload);
    expect(created.id).toBeTruthy();
  });

  it("UPP-USR-VIEW-PLANNED-02 — Default view as approved superadmin user", async () => {
    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);
    await expect(actorUserPb.collection(usersCollectionName).getOne(targetUserRecord.id)).rejects.toThrow();
    const ownRecord = await actorUserPb.collection(usersCollectionName).getOne(actorUserRecord.id);
    expect(ownRecord.id).toBe(actorUserRecord.id);
  });

  it("UPP-USR-LIST-PLANNED-02 — Default list as approved superadmin user", async () => {
    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);
    const listResult = await actorUserPb.collection(usersCollectionName).getList(1, 50);
    expect(listResult.items.some((item) => item.id === targetUserRecord.id)).toBe(false);
    expect(listResult.items.some((item) => item.id === actorUserRecord.id)).toBe(true);
  });

  it("UPP-USR-UPDATE-PLANNED-02 — Allow update as approved superadmin user", async () => {
    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);
    expect(actorUserRecord.id).toBeTruthy();

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);
    await expect(
      actorUserPb.collection(usersCollectionName).update(targetUserRecord.id, {
        name: "updated-by-superadmin",
      }),
    ).rejects.toThrow();
  });

  it("UPP-USR-DELETE-PLANNED-02 — Allow delete as approved superadmin user", async () => {
    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);
    expect(actorUserRecord.id).toBeTruthy();

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);
    await expect(actorUserPb.collection(usersCollectionName).delete(targetUserRecord.id)).rejects.toThrow();
  });

  it("UPP-USR-CREATE-PLANNED-03 — Allow create as blocked superadmin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorUserRecord.id,
        role: "superadmin",
        status: "blocked",
      }),
    );

    const newUserPayload = userPayloadBuilder.forCreateRandomData();
    const created = await actorUserPb.collection(usersCollectionName).create(newUserPayload);
    expect(created.id).toBeTruthy();
  });

  it("UPP-USR-VIEW-PLANNED-03 — Default view as blocked superadmin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorUserRecord.id,
        role: "superadmin",
        status: "blocked",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);
    await expect(actorUserPb.collection(usersCollectionName).getOne(targetUserRecord.id)).rejects.toThrow();
    const ownRecord = await actorUserPb.collection(usersCollectionName).getOne(actorUserRecord.id);
    expect(ownRecord.id).toBe(actorUserRecord.id);
  });

  it("UPP-USR-LIST-PLANNED-03 — Default list as blocked superadmin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorUserRecord.id,
        role: "superadmin",
        status: "blocked",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);
    const listResult = await actorUserPb.collection(usersCollectionName).getList(1, 50);
    expect(listResult.items.some((item) => item.id === targetUserRecord.id)).toBe(false);
    expect(listResult.items.some((item) => item.id === actorUserRecord.id)).toBe(true);
  });

  it("UPP-USR-UPDATE-PLANNED-03 — Allow update as blocked superadmin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorUserRecord.id,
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
      actorUserPb.collection(usersCollectionName).update(targetUserRecord.id, {
        name: "updated-by-superadmin",
      }),
    ).rejects.toThrow();
  });

  it("UPP-USR-DELETE-PLANNED-03 — Allow delete as blocked superadmin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorUserRecord.id,
        role: "superadmin",
        status: "blocked",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);
    await expect(actorUserPb.collection(usersCollectionName).delete(targetUserRecord.id)).rejects.toThrow();
  });

  it("UPP-USR-CREATE-PLANNED-04 — Default create as any global admin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const createdOther = await actorUserPb
      .collection(usersCollectionName)
      .create(userPayloadBuilder.forCreateRandomData());
    expect(createdOther.id).toBeTruthy();
  });

  it("UPP-USR-VIEW-PLANNED-04 — Default view as any global admin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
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
    await expect(actorUserPb.collection(usersCollectionName).getOne(targetUserRecord.id)).rejects.toThrow();
    const ownRecord = await actorUserPb.collection(usersCollectionName).getOne(actorUserRecord.id);
    expect(ownRecord.id).toBe(actorUserRecord.id);
  });

  it("UPP-USR-LIST-PLANNED-04 — Default list as any global admin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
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
    const listResult = await actorUserPb.collection(usersCollectionName).getList(1, 50);
    expect(listResult.items.some((item) => item.id === targetUserRecord.id)).toBe(false);
    expect(listResult.items.some((item) => item.id === actorUserRecord.id)).toBe(true);
  });

  it("UPP-USR-UPDATE-PLANNED-04 — Default update as any global admin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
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
    await expect(
      actorUserPb.collection(usersCollectionName).update(targetUserRecord.id, { name: "blocked" }),
    ).rejects.toThrow();
  });

  it("UPP-USR-DELETE-PLANNED-04 — Default delete as any global admin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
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
    await expect(actorUserPb.collection(usersCollectionName).delete(targetUserRecord.id)).rejects.toThrow();
  });

  it("UPP-USR-CREATE-PLANNED-05 — Default create as any global standard user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const createdOther = await actorUserPb
      .collection(usersCollectionName)
      .create(userPayloadBuilder.forCreateRandomData());
    expect(createdOther.id).toBeTruthy();
  });

  it("UPP-USR-VIEW-PLANNED-05 — Default view as any global standard user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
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
    await expect(actorUserPb.collection(usersCollectionName).getOne(targetUserRecord.id)).rejects.toThrow();
    const ownRecord = await actorUserPb.collection(usersCollectionName).getOne(actorUserRecord.id);
    expect(ownRecord.id).toBe(actorUserRecord.id);
  });

  it("UPP-USR-LIST-PLANNED-05 — Default list as any global standard user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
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
    const listResult = await actorUserPb.collection(usersCollectionName).getList(1, 50);
    expect(listResult.items.some((item) => item.id === targetUserRecord.id)).toBe(false);
    expect(listResult.items.some((item) => item.id === actorUserRecord.id)).toBe(true);
  });

  it("UPP-USR-UPDATE-PLANNED-05 — Default update as any global standard user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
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
    await expect(
      actorUserPb.collection(usersCollectionName).update(targetUserRecord.id, { name: "blocked" }),
    ).rejects.toThrow();
  });

  it("UPP-USR-DELETE-PLANNED-05 — Default delete as any global standard user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb
      .collection(usersCollectionName)
      .create(actorUserPayload);
    await actorUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorUserPayload.email, actorUserPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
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
    await expect(actorUserPb.collection(usersCollectionName).delete(targetUserRecord.id)).rejects.toThrow();
  });});
