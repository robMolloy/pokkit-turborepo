/** UPP-OUP-VIEW-GLOBAL/MEMBER/NON-MEMBER-*: viewing another user's organisationUserPermissions row. */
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
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionView;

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
  it("UPP-OUP-VIEW-GLOBAL-01 — Reject view as pending superadmin user", async () => {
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
      actorPb.collection(organisationUserPermissionsCollectionName).getOne(targetOup.id),
    ).rejects.toThrow();
  });
  it("UPP-OUP-VIEW-GLOBAL-02 — Allow view as approved superadmin user", async () => {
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

    const viewed = await bootstrapSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .getOne(targetOup.id);
    expect(viewed.userId).toBe(targetUserRecord.id);
  });
  it("UPP-OUP-VIEW-GLOBAL-03 — Reject view as blocked superadmin user", async () => {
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
      actorPb.collection(organisationUserPermissionsCollectionName).getOne(targetOup.id),
    ).rejects.toThrow();
  });
  it("UPP-OUP-VIEW-GLOBAL-04 — Reject view as pending global admin user", async () => {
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
      actorPb.collection(organisationUserPermissionsCollectionName).getOne(targetOup.id),
    ).rejects.toThrow();
  });
  it("UPP-OUP-VIEW-GLOBAL-05 — Allow view as approved global admin user", async () => {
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

    const viewed = await actorPb.collection(organisationUserPermissionsCollectionName).getOne(targetOup.id);
    expect(viewed.id).toBe(targetOup.id);
  });
  it("UPP-OUP-VIEW-GLOBAL-06 — Reject view as blocked global admin user", async () => {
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
      actorPb.collection(organisationUserPermissionsCollectionName).getOne(targetOup.id),
    ).rejects.toThrow();
  });
  it("UPP-OUP-VIEW-GLOBAL-07 — Reject view as pending global standard user", async () => {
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
      actorPb.collection(organisationUserPermissionsCollectionName).getOne(targetOup.id),
    ).rejects.toThrow();
  });
  it("UPP-OUP-VIEW-GLOBAL-08 — Allow view as approved global standard user", async () => {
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

    const viewed = await actorPb.collection(organisationUserPermissionsCollectionName).getOne(targetOup.id);
    expect(viewed.id).toBe(targetOup.id);
  });
  it("UPP-OUP-VIEW-GLOBAL-09 — Reject view as blocked global standard user", async () => {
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
      actorPb.collection(organisationUserPermissionsCollectionName).getOne(targetOup.id),
    ).rejects.toThrow();
  });
  it("UPP-OUP-VIEW-MEMBER-01 — Reject view as pending organisation admin user", async () => {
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
      actorPb.collection(organisationUserPermissionsCollectionName).getOne(targetOup.id),
    ).rejects.toThrow();
  });
  it("UPP-OUP-VIEW-MEMBER-02 — Allow view as approved organisation admin user", async () => {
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

    const viewed = await actorPb.collection(organisationUserPermissionsCollectionName).getOne(targetOup.id);
    expect(viewed.id).toBe(targetOup.id);
  });
  it("UPP-OUP-VIEW-MEMBER-03 — Reject view as blocked organisation admin user", async () => {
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
      actorPb.collection(organisationUserPermissionsCollectionName).getOne(targetOup.id),
    ).rejects.toThrow();
  });
  it("UPP-OUP-VIEW-MEMBER-04 — Reject view as pending organisation standard user", async () => {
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
      actorPb.collection(organisationUserPermissionsCollectionName).getOne(targetOup.id),
    ).rejects.toThrow();
  });
  it("UPP-OUP-VIEW-MEMBER-05 — Allow view as approved organisation standard user", async () => {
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

    const viewed = await actorPb.collection(organisationUserPermissionsCollectionName).getOne(targetOup.id);
    expect(viewed.id).toBe(targetOup.id);
  });
  it("UPP-OUP-VIEW-MEMBER-06 — Reject view as blocked organisation standard user", async () => {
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
      actorPb.collection(organisationUserPermissionsCollectionName).getOne(targetOup.id),
    ).rejects.toThrow();
  });
  it("UPP-OUP-VIEW-NON-MEMBER-01 — Reject view as any any user", async () => {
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
      actorPb.collection(organisationUserPermissionsCollectionName).getOne(targetOup.id),
    ).rejects.toThrow();
  });
});
