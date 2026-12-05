/** UPP-OUP-LIST-*: organisationUserPermissions list permissions by actor global/org role. */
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
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionList;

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


  it("UPP-OUP-LIST-GLOBAL-01 — Reject list as pending superadmin user", async () => {
    const bootstrapSuperadminUserPb = createPbConnection();
    const bootstrapSuperadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapSuperadminUserPb
      .collection(usersCollectionName)
      .create(bootstrapSuperadminUserPayload);
    await bootstrapSuperadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        bootstrapSuperadminUserPayload.email,
        bootstrapSuperadminUserPayload.password,
      );

    const actorSuperadminUserPb = createPbConnection();
    const actorSuperadminUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorSuperadminUserRecord = await actorSuperadminUserPb
      .collection(usersCollectionName)
      .create(actorSuperadminUserPayload);
    await actorSuperadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorSuperadminUserPayload.email, actorSuperadminUserPayload.password);

    const actorSuperadminGup = await bootstrapSuperadminUserPb
      .collection(globalUserPermissionsCollectionName)
      .create(
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: actorSuperadminUserRecord.id,
          role: "superadmin",
          status: "approved",
        }),
      );

    await bootstrapSuperadminUserPb.collection(globalUserPermissionsCollectionName).update(
      actorSuperadminGup.id,
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorSuperadminUserRecord.id,
        role: "superadmin",
        status: "pending",
      }),
    );

    const organisationRecord = await bootstrapSuperadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb.collection(usersCollectionName).create(targetUserPayload);

    await bootstrapSuperadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await actorSuperadminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .getFullList();
    expect(list.some((row) => row.userId === targetUserRecord.id)).toBe(false);
  });

  it("UPP-OUP-LIST-GLOBAL-02 — Allow list as approved superadmin user", async () => {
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
    const targetUserRecord = await targetUserPb.collection(usersCollectionName).create(targetUserPayload);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await superadminUserPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetUserRecord.id)).toBe(true);
  });

  it("UPP-OUP-LIST-GLOBAL-03 — Reject list as blocked superadmin user", async () => {
    const bootstrapSuperadminUserPb = createPbConnection();
    const bootstrapSuperadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapSuperadminUserPb
      .collection(usersCollectionName)
      .create(bootstrapSuperadminUserPayload);
    await bootstrapSuperadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        bootstrapSuperadminUserPayload.email,
        bootstrapSuperadminUserPayload.password,
      );

    const actorSuperadminUserPb = createPbConnection();
    const actorSuperadminUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorSuperadminUserRecord = await actorSuperadminUserPb
      .collection(usersCollectionName)
      .create(actorSuperadminUserPayload);
    await actorSuperadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(actorSuperadminUserPayload.email, actorSuperadminUserPayload.password);

    const actorSuperadminGup = await bootstrapSuperadminUserPb
      .collection(globalUserPermissionsCollectionName)
      .create(
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: actorSuperadminUserRecord.id,
          role: "superadmin",
          status: "approved",
        }),
      );

    await bootstrapSuperadminUserPb.collection(globalUserPermissionsCollectionName).update(
      actorSuperadminGup.id,
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorSuperadminUserRecord.id,
        role: "superadmin",
        status: "blocked",
      }),
    );

    const organisationRecord = await bootstrapSuperadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb.collection(usersCollectionName).create(targetUserPayload);

    await bootstrapSuperadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await actorSuperadminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .getFullList();
    expect(list.some((row) => row.userId === targetUserRecord.id)).toBe(false);
  });

  it("UPP-OUP-LIST-GLOBAL-04 — Reject list as pending global admin user", async () => {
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
    const actorUserRecord = await actorUserPb.collection(usersCollectionName).create(actorUserPayload);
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

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb.collection(usersCollectionName).create(targetUserPayload);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await actorUserPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetUserRecord.id)).toBe(false);
  });

  it("UPP-OUP-LIST-GLOBAL-05 — Allow list as approved global admin user", async () => {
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
    const actorUserRecord = await actorUserPb.collection(usersCollectionName).create(actorUserPayload);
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

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb.collection(usersCollectionName).create(targetUserPayload);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await actorUserPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetUserRecord.id)).toBe(true);
    expect(list.length).toBeGreaterThanOrEqual(2);
  });

  it("UPP-OUP-LIST-GLOBAL-06 — Reject list as blocked global admin user", async () => {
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
    const actorUserRecord = await actorUserPb.collection(usersCollectionName).create(actorUserPayload);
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

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb.collection(usersCollectionName).create(targetUserPayload);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await actorUserPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetUserRecord.id)).toBe(false);
  });

  it("UPP-OUP-LIST-GLOBAL-07 — Reject list as pending global standard user", async () => {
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
    const actorUserRecord = await actorUserPb.collection(usersCollectionName).create(actorUserPayload);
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

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb.collection(usersCollectionName).create(targetUserPayload);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await actorUserPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetUserRecord.id)).toBe(false);
  });

  it("UPP-OUP-LIST-GLOBAL-08 — Allow list as approved global standard user", async () => {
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
    const actorUserRecord = await actorUserPb.collection(usersCollectionName).create(actorUserPayload);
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

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb.collection(usersCollectionName).create(targetUserPayload);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await actorUserPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetUserRecord.id)).toBe(true);
    expect(list.length).toBeGreaterThanOrEqual(2);
  });

  it("UPP-OUP-LIST-GLOBAL-09 — Reject list as blocked global standard user", async () => {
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
    const actorUserRecord = await actorUserPb.collection(usersCollectionName).create(actorUserPayload);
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

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb.collection(usersCollectionName).create(targetUserPayload);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await actorUserPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetUserRecord.id)).toBe(false);
  });

  it("UPP-OUP-LIST-MEMBER-01 — Reject list as pending organisation admin user", async () => {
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
    const actorUserRecord = await actorUserPb.collection(usersCollectionName).create(actorUserPayload);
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
    const targetUserRecord = await targetUserPb.collection(usersCollectionName).create(targetUserPayload);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await actorUserPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetUserRecord.id)).toBe(false);
  });

  it("UPP-OUP-LIST-MEMBER-02 — Allow list as approved organisation admin user", async () => {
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
    const actorUserRecord = await actorUserPb.collection(usersCollectionName).create(actorUserPayload);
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
    const targetUserRecord = await targetUserPb.collection(usersCollectionName).create(targetUserPayload);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await actorUserPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetUserRecord.id)).toBe(true);
    expect(list.length).toBeGreaterThanOrEqual(2);
  });

  it("UPP-OUP-LIST-MEMBER-03 — Reject list as blocked organisation admin user", async () => {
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
    const actorUserRecord = await actorUserPb.collection(usersCollectionName).create(actorUserPayload);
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
    const targetUserRecord = await targetUserPb.collection(usersCollectionName).create(targetUserPayload);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await actorUserPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetUserRecord.id)).toBe(false);
  });

  it("UPP-OUP-LIST-MEMBER-04 — Reject list as pending organisation standard user", async () => {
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
    const actorUserRecord = await actorUserPb.collection(usersCollectionName).create(actorUserPayload);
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
    const targetUserRecord = await targetUserPb.collection(usersCollectionName).create(targetUserPayload);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await actorUserPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetUserRecord.id)).toBe(false);
  });

  it("UPP-OUP-LIST-MEMBER-05 — Allow list as approved organisation standard user", async () => {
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
    const actorUserRecord = await actorUserPb.collection(usersCollectionName).create(actorUserPayload);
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
    const targetUserRecord = await targetUserPb.collection(usersCollectionName).create(targetUserPayload);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await actorUserPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetUserRecord.id)).toBe(true);
    expect(list.length).toBeGreaterThanOrEqual(2);
  });

  it("UPP-OUP-LIST-MEMBER-06 — Reject list as blocked organisation standard user", async () => {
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
    const actorUserRecord = await actorUserPb.collection(usersCollectionName).create(actorUserPayload);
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
    const targetUserRecord = await targetUserPb.collection(usersCollectionName).create(targetUserPayload);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await actorUserPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetUserRecord.id)).toBe(false);
  });

  it("UPP-OUP-LIST-NON-MEMBER-01 — Reject list as any any user", async () => {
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
    const targetUserRecord = await targetUserPb.collection(usersCollectionName).create(targetUserPayload);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const nonMemberUserPb = createPbConnection();
    const nonMemberUserPayload = userPayloadBuilder.forCreateRandomData();
    await nonMemberUserPb.collection(usersCollectionName).create(nonMemberUserPayload);
    await nonMemberUserPb
      .collection(usersCollectionName)
      .authWithPassword(nonMemberUserPayload.email, nonMemberUserPayload.password);

    const list = await nonMemberUserPb
      .collection(organisationUserPermissionsCollectionName)
      .getFullList();
    expect(list.some((row) => row.userId === targetUserRecord.id)).toBe(false);
  });
});
