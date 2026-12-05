/** UPP-OUP-UPDATE-GLOBAL/MEMBER/NON-MEMBER-*: updating another user's organisationUserPermissions row. */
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
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

    const targetOup = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb.collection(usersCollectionName).authWithPassword(actorPayload.email, actorPayload.password);

    const actorGup = await bootstrapSuperadminPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "superadmin",
        status: "approved",
      }),
    );
    await bootstrapSuperadminPb.collection(globalUserPermissionsCollectionName).update(
      actorGup.id,
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "superadmin",
        status: "pending",
      }),
    );

    await expect(
      actorPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id,       {
        ...targetOup,
        status: "blocked",
      }),
    ).rejects.toThrow();
  });
  it("UPP-OUP-UPDATE-GLOBAL-02 — Allow update as approved superadmin user", async () => {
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
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

    const targetOup = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    const updated = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .update(targetOup.id,       {
        ...targetOup,
        status: "blocked",
      });
    expect(updated.status).toBe("blocked");
  });
  it("UPP-OUP-UPDATE-GLOBAL-03 — Reject update as blocked superadmin user", async () => {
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
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

    const targetOup = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb.collection(usersCollectionName).authWithPassword(actorPayload.email, actorPayload.password);

    const actorGup = await bootstrapSuperadminPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "superadmin",
        status: "approved",
      }),
    );
    await bootstrapSuperadminPb.collection(globalUserPermissionsCollectionName).update(
      actorGup.id,
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "superadmin",
        status: "blocked",
      }),
    );

    await expect(
      actorPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id,       {
        ...targetOup,
        status: "blocked",
      }),
    ).rejects.toThrow();
  });
  it("UPP-OUP-UPDATE-GLOBAL-04 — Reject update as pending global admin user", async () => {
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
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

    const targetOup = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb.collection(usersCollectionName).authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapSuperadminPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "admin",
        status: "pending",
      }),
    );

    await expect(
      actorPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id,       {
        ...targetOup,
        status: "blocked",
      }),
    ).rejects.toThrow();
  });
  it("UPP-OUP-UPDATE-GLOBAL-05 — Reject update as approved global admin user", async () => {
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
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

    const targetOup = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb.collection(usersCollectionName).authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapSuperadminPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    await expect(
      actorPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id,       {
        ...targetOup,
        status: "blocked",
      }),
    ).rejects.toThrow();
  });
  it("UPP-OUP-UPDATE-GLOBAL-06 — Reject update as blocked global admin user", async () => {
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
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

    const targetOup = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb.collection(usersCollectionName).authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapSuperadminPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "admin",
        status: "blocked",
      }),
    );

    await expect(
      actorPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id,       {
        ...targetOup,
        status: "blocked",
      }),
    ).rejects.toThrow();
  });
  it("UPP-OUP-UPDATE-GLOBAL-07 — Reject update as pending global standard user", async () => {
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
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

    const targetOup = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb.collection(usersCollectionName).authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapSuperadminPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "standard",
        status: "pending",
      }),
    );

    await expect(
      actorPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id,       {
        ...targetOup,
        status: "blocked",
      }),
    ).rejects.toThrow();
  });
  it("UPP-OUP-UPDATE-GLOBAL-08 — Reject update as approved global standard user", async () => {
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
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

    const targetOup = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb.collection(usersCollectionName).authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapSuperadminPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    await expect(
      actorPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id,       {
        ...targetOup,
        status: "blocked",
      }),
    ).rejects.toThrow();
  });
  it("UPP-OUP-UPDATE-GLOBAL-09 — Reject update as blocked global standard user", async () => {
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
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

    const targetOup = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb.collection(usersCollectionName).authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapSuperadminPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "standard",
        status: "blocked",
      }),
    );

    await expect(
      actorPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id,       {
        ...targetOup,
        status: "blocked",
      }),
    ).rejects.toThrow();
  });
  it("UPP-OUP-UPDATE-MEMBER-01 — Reject update as pending organisation admin user", async () => {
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
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

    const targetOup = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb.collection(usersCollectionName).authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapSuperadminPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: actorRecord.id,
        role: "admin",
        status: "pending",
      }),
    );

    await expect(
      actorPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id,       {
        ...targetOup,
        status: "blocked",
      }),
    ).rejects.toThrow();
  });
  it("UPP-OUP-UPDATE-MEMBER-02 — Allow update as approved organisation admin user", async () => {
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
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

    const targetOup = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb.collection(usersCollectionName).authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapSuperadminPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: actorRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const updated = await actorPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id,       {
        ...targetOup,
        status: "blocked",
      });
    expect(updated.status).toBe("blocked");
  });
  it("UPP-OUP-UPDATE-MEMBER-03 — Reject update as blocked organisation admin user", async () => {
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
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

    const targetOup = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb.collection(usersCollectionName).authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapSuperadminPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: actorRecord.id,
        role: "admin",
        status: "blocked",
      }),
    );

    await expect(
      actorPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id,       {
        ...targetOup,
        status: "blocked",
      }),
    ).rejects.toThrow();
  });
  it("UPP-OUP-UPDATE-MEMBER-04 — Reject update as pending organisation standard user", async () => {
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
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

    const targetOup = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb.collection(usersCollectionName).authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapSuperadminPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: actorRecord.id,
        role: "standard",
        status: "pending",
      }),
    );

    await expect(
      actorPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id,       {
        ...targetOup,
        status: "blocked",
      }),
    ).rejects.toThrow();
  });
  it("UPP-OUP-UPDATE-MEMBER-05 — Reject update as approved organisation standard user", async () => {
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
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

    const targetOup = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb.collection(usersCollectionName).authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapSuperadminPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: actorRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    await expect(
      actorPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id,       {
        ...targetOup,
        status: "blocked",
      }),
    ).rejects.toThrow();
  });
  it("UPP-OUP-UPDATE-MEMBER-06 — Reject update as blocked organisation standard user", async () => {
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
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

    const targetOup = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb.collection(usersCollectionName).authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapSuperadminPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: actorRecord.id,
        role: "standard",
        status: "blocked",
      }),
    );

    await expect(
      actorPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id,       {
        ...targetOup,
        status: "blocked",
      }),
    ).rejects.toThrow();
  });
  it("UPP-OUP-UPDATE-NON-MEMBER-01 — Reject update as any any user", async () => {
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
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

    const targetOup = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb.collection(usersCollectionName).authWithPassword(actorPayload.email, actorPayload.password);

    await bootstrapSuperadminPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    await expect(
      actorPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id,       {
        ...targetOup,
        status: "blocked",
      }),
    ).rejects.toThrow();
  });
  it("UPP-OUP-UPDATE-IDENTITY-LOCK-01 — Reject update when userId or orgId would change on organisation user permission", async () => {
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
    await targetUserPb
      .collection(usersCollectionName)
      .authWithPassword(targetUserPayload.email, targetUserPayload.password);

    const targetOup = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

    const otherOrgRecord = await bootstrapSuperadminPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const otherUserRecord = await bootstrapSuperadminPb
      .collection(usersCollectionName)
      .create(userPayloadBuilder.forCreateRandomData());

    await expect(
      bootstrapSuperadminPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id, {
        ...targetOup,
        userId: otherUserRecord.id,
      }),
    ).rejects.toThrow();

    await expect(
      bootstrapSuperadminPb.collection(organisationUserPermissionsCollectionName).update(targetOup.id, {
        ...targetOup,
        orgId: otherOrgRecord.id,
      }),
    ).rejects.toThrow();
  });
});
