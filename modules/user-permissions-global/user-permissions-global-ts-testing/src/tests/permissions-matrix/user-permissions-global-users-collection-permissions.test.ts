/** UPP-USR-*: PocketBase `users` collection — default list/view; superadmin manage others for create/update/delete. */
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

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "superadmin",
        status: "pending",
      }),
    );

    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    const newUserPayload = userPayloadBuilder.forCreateRandomData();
    const created = await actorPb.collection(usersCollectionName).create(newUserPayload);
    expect(created.id).toBeTruthy();
  });

  it("UPP-USR-VIEW-PLANNED-01 — Default view as pending superadmin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "superadmin",
        status: "pending",
      }),
    );

    const targetPb = createPbConnection();
    const targetPayload = userPayloadBuilder.forCreateRandomData();
    const targetRecord = await targetPb.collection(usersCollectionName).create(targetPayload);

    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await expect(actorPb.collection(usersCollectionName).getOne(targetRecord.id)).rejects.toThrow();
  });

  it("UPP-USR-LIST-PLANNED-01 — Default list as pending superadmin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "superadmin",
        status: "pending",
      }),
    );

    const targetPb = createPbConnection();
    const targetPayload = userPayloadBuilder.forCreateRandomData();
    await targetPb.collection(usersCollectionName).create(targetPayload);

    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    const listed = await actorPb.collection(usersCollectionName).getFullList();
    expect(listed.every((r) => r.id === actorRecord.id)).toBe(true);
  });

  it("UPP-USR-UPDATE-PLANNED-01 — Allow update as pending superadmin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "superadmin",
        status: "pending",
      }),
    );

    const targetPb = createPbConnection();
    const targetPayload = userPayloadBuilder.forCreateRandomData();
    const targetRecord = await targetPb.collection(usersCollectionName).create(targetPayload);

    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    const updated = await actorPb.collection(usersCollectionName).update(targetRecord.id, {
      name: "updated-by-pending-superadmin",
    });
    expect(updated.name).toBe("updated-by-pending-superadmin");
  });

  it("UPP-USR-DELETE-PLANNED-01 — Allow delete as pending superadmin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "superadmin",
        status: "pending",
      }),
    );

    const targetPb = createPbConnection();
    const targetPayload = userPayloadBuilder.forCreateRandomData();
    const targetRecord = await targetPb.collection(usersCollectionName).create(targetPayload);

    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await actorPb.collection(usersCollectionName).delete(targetRecord.id);
    await expect(actorPb.collection(usersCollectionName).getOne(targetRecord.id)).rejects.toThrow();
  });

  it("UPP-USR-CREATE-PLANNED-02 — Allow create as approved superadmin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "superadmin",
        status: "approved",
      }),
    );

    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    const newUserPayload = userPayloadBuilder.forCreateRandomData();
    const created = await actorPb.collection(usersCollectionName).create(newUserPayload);
    expect(created.id).toBeTruthy();
  });

  it("UPP-USR-VIEW-PLANNED-02 — Default view as approved superadmin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "superadmin",
        status: "approved",
      }),
    );

    const targetPb = createPbConnection();
    const targetPayload = userPayloadBuilder.forCreateRandomData();
    const targetRecord = await targetPb.collection(usersCollectionName).create(targetPayload);

    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await expect(actorPb.collection(usersCollectionName).getOne(targetRecord.id)).rejects.toThrow();
  });

  it("UPP-USR-LIST-PLANNED-02 — Default list as approved superadmin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "superadmin",
        status: "approved",
      }),
    );

    const targetPb = createPbConnection();
    const targetPayload = userPayloadBuilder.forCreateRandomData();
    await targetPb.collection(usersCollectionName).create(targetPayload);

    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    const listed = await actorPb.collection(usersCollectionName).getFullList();
    expect(listed.every((r) => r.id === actorRecord.id)).toBe(true);
  });

  it("UPP-USR-UPDATE-PLANNED-02 — Allow update as approved superadmin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "superadmin",
        status: "approved",
      }),
    );

    const targetPb = createPbConnection();
    const targetPayload = userPayloadBuilder.forCreateRandomData();
    const targetRecord = await targetPb.collection(usersCollectionName).create(targetPayload);

    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    const updated = await actorPb.collection(usersCollectionName).update(targetRecord.id, {
      name: "updated-by-approved-superadmin",
    });
    expect(updated.name).toBe("updated-by-approved-superadmin");
  });

  it("UPP-USR-DELETE-PLANNED-02 — Allow delete as approved superadmin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "superadmin",
        status: "approved",
      }),
    );

    const targetPb = createPbConnection();
    const targetPayload = userPayloadBuilder.forCreateRandomData();
    const targetRecord = await targetPb.collection(usersCollectionName).create(targetPayload);

    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await actorPb.collection(usersCollectionName).delete(targetRecord.id);
    await expect(actorPb.collection(usersCollectionName).getOne(targetRecord.id)).rejects.toThrow();
  });

  it("UPP-USR-CREATE-PLANNED-03 — Allow create as blocked superadmin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "superadmin",
        status: "blocked",
      }),
    );

    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    const newUserPayload = userPayloadBuilder.forCreateRandomData();
    const created = await actorPb.collection(usersCollectionName).create(newUserPayload);
    expect(created.id).toBeTruthy();
  });

  it("UPP-USR-VIEW-PLANNED-03 — Default view as blocked superadmin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "superadmin",
        status: "blocked",
      }),
    );

    const targetPb = createPbConnection();
    const targetPayload = userPayloadBuilder.forCreateRandomData();
    const targetRecord = await targetPb.collection(usersCollectionName).create(targetPayload);

    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await expect(actorPb.collection(usersCollectionName).getOne(targetRecord.id)).rejects.toThrow();
  });

  it("UPP-USR-LIST-PLANNED-03 — Default list as blocked superadmin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "superadmin",
        status: "blocked",
      }),
    );

    const targetPb = createPbConnection();
    const targetPayload = userPayloadBuilder.forCreateRandomData();
    await targetPb.collection(usersCollectionName).create(targetPayload);

    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    const listed = await actorPb.collection(usersCollectionName).getFullList();
    expect(listed.every((r) => r.id === actorRecord.id)).toBe(true);
  });

  it("UPP-USR-UPDATE-PLANNED-03 — Allow update as blocked superadmin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "superadmin",
        status: "blocked",
      }),
    );

    const targetPb = createPbConnection();
    const targetPayload = userPayloadBuilder.forCreateRandomData();
    const targetRecord = await targetPb.collection(usersCollectionName).create(targetPayload);

    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    const updated = await actorPb.collection(usersCollectionName).update(targetRecord.id, {
      name: "updated-by-blocked-superadmin",
    });
    expect(updated.name).toBe("updated-by-blocked-superadmin");
  });

  it("UPP-USR-DELETE-PLANNED-03 — Allow delete as blocked superadmin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "superadmin",
        status: "blocked",
      }),
    );

    const targetPb = createPbConnection();
    const targetPayload = userPayloadBuilder.forCreateRandomData();
    const targetRecord = await targetPb.collection(usersCollectionName).create(targetPayload);

    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await actorPb.collection(usersCollectionName).delete(targetRecord.id);
    await expect(actorPb.collection(usersCollectionName).getOne(targetRecord.id)).rejects.toThrow();
  });

  it("UPP-USR-CREATE-PLANNED-04 — Default create as any global admin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    const newUserPayload = userPayloadBuilder.forCreateRandomData();
    const created = await actorPb.collection(usersCollectionName).create(newUserPayload);
    expect(created.id).toBeTruthy();
  });

  it("UPP-USR-VIEW-PLANNED-04 — Default view as any global admin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const targetPb = createPbConnection();
    const targetPayload = userPayloadBuilder.forCreateRandomData();
    const targetRecord = await targetPb.collection(usersCollectionName).create(targetPayload);

    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await expect(actorPb.collection(usersCollectionName).getOne(targetRecord.id)).rejects.toThrow();
  });

  it("UPP-USR-LIST-PLANNED-04 — Default list as any global admin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const targetPb = createPbConnection();
    const targetPayload = userPayloadBuilder.forCreateRandomData();
    await targetPb.collection(usersCollectionName).create(targetPayload);

    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    const listed = await actorPb.collection(usersCollectionName).getFullList();
    expect(listed.every((r) => r.id === actorRecord.id)).toBe(true);
  });

  it("UPP-USR-UPDATE-PLANNED-04 — Default update as any global admin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const targetPb = createPbConnection();
    const targetPayload = userPayloadBuilder.forCreateRandomData();
    const targetRecord = await targetPb.collection(usersCollectionName).create(targetPayload);

    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await expect(
      actorPb.collection(usersCollectionName).update(targetRecord.id, { name: "blocked" }),
    ).rejects.toThrow();
  });

  it("UPP-USR-DELETE-PLANNED-04 — Default delete as any global admin user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const targetPb = createPbConnection();
    const targetPayload = userPayloadBuilder.forCreateRandomData();
    const targetRecord = await targetPb.collection(usersCollectionName).create(targetPayload);

    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await expect(actorPb.collection(usersCollectionName).delete(targetRecord.id)).rejects.toThrow();
  });

  it("UPP-USR-CREATE-PLANNED-05 — Default create as any global standard user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    const newUserPayload = userPayloadBuilder.forCreateRandomData();
    const created = await actorPb.collection(usersCollectionName).create(newUserPayload);
    expect(created.id).toBeTruthy();
  });

  it("UPP-USR-VIEW-PLANNED-05 — Default view as any global standard user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const targetPb = createPbConnection();
    const targetPayload = userPayloadBuilder.forCreateRandomData();
    const targetRecord = await targetPb.collection(usersCollectionName).create(targetPayload);

    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await expect(actorPb.collection(usersCollectionName).getOne(targetRecord.id)).rejects.toThrow();
  });

  it("UPP-USR-LIST-PLANNED-05 — Default list as any global standard user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const targetPb = createPbConnection();
    const targetPayload = userPayloadBuilder.forCreateRandomData();
    await targetPb.collection(usersCollectionName).create(targetPayload);

    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    const listed = await actorPb.collection(usersCollectionName).getFullList();
    expect(listed.every((r) => r.id === actorRecord.id)).toBe(true);
  });

  it("UPP-USR-UPDATE-PLANNED-05 — Default update as any global standard user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const targetPb = createPbConnection();
    const targetPayload = userPayloadBuilder.forCreateRandomData();
    const targetRecord = await targetPb.collection(usersCollectionName).create(targetPayload);

    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await expect(
      actorPb.collection(usersCollectionName).update(targetRecord.id, { name: "blocked" }),
    ).rejects.toThrow();
  });

  it("UPP-USR-DELETE-PLANNED-05 — Default delete as any global standard user", async () => {
    const bootstrapPb = createPbConnection();
    const bootstrapPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapPb.collection(usersCollectionName).create(bootstrapPayload);
    await bootstrapPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapPayload.email, bootstrapPayload.password);

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const targetPb = createPbConnection();
    const targetPayload = userPayloadBuilder.forCreateRandomData();
    const targetRecord = await targetPb.collection(usersCollectionName).create(targetPayload);

    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await expect(actorPb.collection(usersCollectionName).delete(targetRecord.id)).rejects.toThrow();
  });
});