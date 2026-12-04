/** UPP-GUP-LIST-OTHER-*: list globalUserPermissions rows for users other than @request.auth.id. */
import {
  getPbFilePath,
  getPbServeUrl,
  killPbInstance,
  servePb,
  truncatePbCollections,
  upsertPbAdminCredentialsFromCli,
} from "@repo/pokkit-testing";
import { superuserEmail, superuserPassword } from "@repo/add-default-superuser-pb-ts-helpers";
import { globalUserPermissionsCollectionName } from "@repo/user-permissions-pb-ts-helpers";
import {
  globalUserPermissionsPayloadBuilder,
  userPayloadBuilder,
} from "@repo/pokkit-db-permissions-ts-helpers";
import { superusersCollectionName, usersCollectionName } from "@repo/pocketbase-ts-helpers";
import fse from "fs-extra";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { PocketBase } from "../../config/pocketbaseConfig";
import { sourceTestBuildDirPath } from "../_testConstants";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

const testMetadata =
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionList;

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

  it("UPP-GUP-LIST-OTHER-01 — Allow list as any superadmin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const otherUserPb = createPbConnection();
    const otherUserPayload = userPayloadBuilder.forCreateRandomData();
    const otherUserRecord = await otherUserPb.collection(usersCollectionName).create(otherUserPayload);

    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: otherUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await superadminUserPb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.length).toBeGreaterThanOrEqual(2);
  });

  it("UPP-GUP-LIST-OTHER-02 — Reject list as pending global admin user", async () => {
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

    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: adminUserRecord.id,
        role: "admin",
        status: "pending",
      }),
    );

    const otherUserPb = createPbConnection();
    const otherUserPayload = userPayloadBuilder.forCreateRandomData();
    const otherUserRecord = await otherUserPb.collection(usersCollectionName).create(otherUserPayload);

    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: otherUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    await expect(
      adminUserPb.collection(globalUserPermissionsCollectionName).getFullList(),
    ).rejects.toThrow();
  });

  it("UPP-GUP-LIST-OTHER-03 — Allow list as approved global admin user", async () => {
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

    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: adminUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const otherUserPb = createPbConnection();
    const otherUserPayload = userPayloadBuilder.forCreateRandomData();
    const otherUserRecord = await otherUserPb.collection(usersCollectionName).create(otherUserPayload);

    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: otherUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await adminUserPb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.length).toBeGreaterThanOrEqual(2);
  });

  it("UPP-GUP-LIST-OTHER-04 — Reject list as blocked global admin user", async () => {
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

    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: adminUserRecord.id,
        role: "admin",
        status: "blocked",
      }),
    );

    const otherUserPb = createPbConnection();
    const otherUserPayload = userPayloadBuilder.forCreateRandomData();
    const otherUserRecord = await otherUserPb.collection(usersCollectionName).create(otherUserPayload);

    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: otherUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    await expect(
      adminUserPb.collection(globalUserPermissionsCollectionName).getFullList(),
    ).rejects.toThrow();
  });

  it("UPP-GUP-LIST-OTHER-05 — Reject list as pending global standard user", async () => {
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

    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: standardUserRecord.id,
        role: "standard",
        status: "pending",
      }),
    );

    const otherUserPb = createPbConnection();
    const otherUserPayload = userPayloadBuilder.forCreateRandomData();
    const otherUserRecord = await otherUserPb.collection(usersCollectionName).create(otherUserPayload);

    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: otherUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    await expect(
      standardUserPb.collection(globalUserPermissionsCollectionName).getFullList(),
    ).rejects.toThrow();
  });

  it("UPP-GUP-LIST-OTHER-06 — Allow list as approved global standard user", async () => {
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

    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: standardUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const otherUserPb = createPbConnection();
    const otherUserPayload = userPayloadBuilder.forCreateRandomData();
    const otherUserRecord = await otherUserPb.collection(usersCollectionName).create(otherUserPayload);

    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: otherUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await standardUserPb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.length).toBeGreaterThanOrEqual(2);
  });

  it("UPP-GUP-LIST-OTHER-07 — Reject list as blocked global standard user", async () => {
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

    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: standardUserRecord.id,
        role: "standard",
        status: "blocked",
      }),
    );

    const otherUserPb = createPbConnection();
    const otherUserPayload = userPayloadBuilder.forCreateRandomData();
    const otherUserRecord = await otherUserPb.collection(usersCollectionName).create(otherUserPayload);

    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: otherUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    await expect(
      standardUserPb.collection(globalUserPermissionsCollectionName).getFullList(),
    ).rejects.toThrow();
  });
});