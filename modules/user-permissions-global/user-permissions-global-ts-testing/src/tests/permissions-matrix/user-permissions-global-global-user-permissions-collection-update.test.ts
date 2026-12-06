/** UPP-GUP-UPDATE-OTHER-*: only superadmin may update another user's globalUserPermissions row. */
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
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionUpdate;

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

  it("UPP-GUP-UPDATE-OTHER-01 — Allow update as approved global superadmin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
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

    const targetGup = await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const updatePayload = globalUserPermissionsPayloadBuilder.forCreateData({
      userId: targetGup.userId,
      role: "standard",
      status: "blocked",
    });
    const updated = await superadminUserPb
      .collection(globalUserPermissionsCollectionName)
      .update(targetGup.id, updatePayload);
    expect(updated).toMatchObject(updatePayload);
  });

  it("UPP-GUP-UPDATE-OTHER-02 — Reject update as pending global admin user", async () => {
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

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

    const targetGup = await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    await expect(
      adminUserPb.collection(globalUserPermissionsCollectionName).update(
        targetGup.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: targetGup.userId,
          role: "standard",
          status: "blocked",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-UPDATE-OTHER-03 — Reject update as approved global admin user", async () => {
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

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

    const targetGup = await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    await expect(
      adminUserPb.collection(globalUserPermissionsCollectionName).update(
        targetGup.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: targetGup.userId,
          role: "standard",
          status: "blocked",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-UPDATE-OTHER-04 — Reject update as blocked global admin user", async () => {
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

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

    const targetGup = await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    await expect(
      adminUserPb.collection(globalUserPermissionsCollectionName).update(
        targetGup.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: targetGup.userId,
          role: "standard",
          status: "blocked",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-UPDATE-OTHER-05 — Reject update as pending global standard user", async () => {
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

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

    const targetGup = await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    await expect(
      standardUserPb.collection(globalUserPermissionsCollectionName).update(
        targetGup.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: targetGup.userId,
          role: "standard",
          status: "blocked",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-UPDATE-OTHER-06 — Reject update as approved global standard user", async () => {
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

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

    const targetGup = await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    await expect(
      standardUserPb.collection(globalUserPermissionsCollectionName).update(
        targetGup.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: targetGup.userId,
          role: "standard",
          status: "blocked",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-UPDATE-OTHER-07 — Reject update as blocked global standard user", async () => {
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

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

    const targetGup = await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    await expect(
      standardUserPb.collection(globalUserPermissionsCollectionName).update(
        targetGup.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: targetGup.userId,
          role: "standard",
          status: "blocked",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-UPDATE-OTHER-08 — Reject update as pending global superadmin user", async () => {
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

    await approvedSuperadminPb.collection(globalUserPermissionsCollectionName).create(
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
    const targetGup = await approvedSuperadminPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    await expect(
      pendingSuperadminPb.collection(globalUserPermissionsCollectionName).update(
        targetGup.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: targetGup.userId,
          role: "standard",
          status: "blocked",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-UPDATE-OTHER-09 — Reject update as blocked global superadmin user", async () => {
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

    await approvedSuperadminPb.collection(globalUserPermissionsCollectionName).create(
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
    const targetGup = await approvedSuperadminPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    await expect(
      blockedSuperadminPb.collection(globalUserPermissionsCollectionName).update(
        targetGup.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: targetGup.userId,
          role: "standard",
          status: "pending",
        }),
      ),
    ).rejects.toThrow();
  });
});