/** UPP-OUP-LIST-*: listing organisationUserPermissions rows across global, member, and non-member roles. */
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
    const setupPb = createPbConnection();
    const setupUserPayload = userPayloadBuilder.forCreateRandomData();
    await setupPb.collection(usersCollectionName).create(setupUserPayload);
    await setupPb
      .collection(usersCollectionName)
      .authWithPassword(setupUserPayload.email, setupUserPayload.password);

    const organisationRecord = await setupPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await setupPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await setupPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "superadmin",
        status: "pending",
      }),
    );

    const list = await actorPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.id === targetOup.id)).toBe(false);
    expect(list.length).toBe(0);
  });

  it("UPP-OUP-LIST-GLOBAL-02 — Allow list as approved superadmin user", async () => {
    const setupPb = createPbConnection();
    const setupUserPayload = userPayloadBuilder.forCreateRandomData();
    await setupPb.collection(usersCollectionName).create(setupUserPayload);
    await setupPb
      .collection(usersCollectionName)
      .authWithPassword(setupUserPayload.email, setupUserPayload.password);

    const organisationRecord = await setupPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await setupPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await setupPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "superadmin",
        status: "approved",
      }),
    );

    const list = await actorPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.id === targetOup.id)).toBe(true);
    expect(list.length).toBeGreaterThanOrEqual(1);
  });

  it("UPP-OUP-LIST-GLOBAL-03 — Reject list as blocked superadmin user", async () => {
    const setupPb = createPbConnection();
    const setupUserPayload = userPayloadBuilder.forCreateRandomData();
    await setupPb.collection(usersCollectionName).create(setupUserPayload);
    await setupPb
      .collection(usersCollectionName)
      .authWithPassword(setupUserPayload.email, setupUserPayload.password);

    const organisationRecord = await setupPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await setupPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await setupPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "superadmin",
        status: "blocked",
      }),
    );

    const list = await actorPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.id === targetOup.id)).toBe(false);
    expect(list.length).toBe(0);
  });

  it("UPP-OUP-LIST-GLOBAL-04 — Reject list as pending global admin user", async () => {
    const setupPb = createPbConnection();
    const setupUserPayload = userPayloadBuilder.forCreateRandomData();
    await setupPb.collection(usersCollectionName).create(setupUserPayload);
    await setupPb
      .collection(usersCollectionName)
      .authWithPassword(setupUserPayload.email, setupUserPayload.password);

    const organisationRecord = await setupPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await setupPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await setupPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "admin",
        status: "pending",
      }),
    );

    const list = await actorPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.id === targetOup.id)).toBe(false);
  });

  it("UPP-OUP-LIST-GLOBAL-05 — Allow list as approved global admin user", async () => {
    const setupPb = createPbConnection();
    const setupUserPayload = userPayloadBuilder.forCreateRandomData();
    await setupPb.collection(usersCollectionName).create(setupUserPayload);
    await setupPb
      .collection(usersCollectionName)
      .authWithPassword(setupUserPayload.email, setupUserPayload.password);

    const organisationRecord = await setupPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await setupPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await setupPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const list = await actorPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.id === targetOup.id)).toBe(true);
    expect(list.length).toBeGreaterThanOrEqual(1);
  });

  it("UPP-OUP-LIST-GLOBAL-06 — Reject list as blocked global admin user", async () => {
    const setupPb = createPbConnection();
    const setupUserPayload = userPayloadBuilder.forCreateRandomData();
    await setupPb.collection(usersCollectionName).create(setupUserPayload);
    await setupPb
      .collection(usersCollectionName)
      .authWithPassword(setupUserPayload.email, setupUserPayload.password);

    const organisationRecord = await setupPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await setupPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await setupPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "admin",
        status: "blocked",
      }),
    );

    const list = await actorPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.id === targetOup.id)).toBe(false);
  });

  it("UPP-OUP-LIST-GLOBAL-07 — Reject list as pending global standard user", async () => {
    const setupPb = createPbConnection();
    const setupUserPayload = userPayloadBuilder.forCreateRandomData();
    await setupPb.collection(usersCollectionName).create(setupUserPayload);
    await setupPb
      .collection(usersCollectionName)
      .authWithPassword(setupUserPayload.email, setupUserPayload.password);

    const organisationRecord = await setupPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await setupPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await setupPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "standard",
        status: "pending",
      }),
    );

    const list = await actorPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.id === targetOup.id)).toBe(false);
  });

  it("UPP-OUP-LIST-GLOBAL-08 — Allow list as approved global standard user", async () => {
    const setupPb = createPbConnection();
    const setupUserPayload = userPayloadBuilder.forCreateRandomData();
    await setupPb.collection(usersCollectionName).create(setupUserPayload);
    await setupPb
      .collection(usersCollectionName)
      .authWithPassword(setupUserPayload.email, setupUserPayload.password);

    const organisationRecord = await setupPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await setupPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await setupPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await actorPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.id === targetOup.id)).toBe(true);
    expect(list.length).toBeGreaterThanOrEqual(1);
  });

  it("UPP-OUP-LIST-GLOBAL-09 — Reject list as blocked global standard user", async () => {
    const setupPb = createPbConnection();
    const setupUserPayload = userPayloadBuilder.forCreateRandomData();
    await setupPb.collection(usersCollectionName).create(setupUserPayload);
    await setupPb
      .collection(usersCollectionName)
      .authWithPassword(setupUserPayload.email, setupUserPayload.password);

    const organisationRecord = await setupPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await setupPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await setupPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: actorRecord.id,
        role: "standard",
        status: "blocked",
      }),
    );

    const list = await actorPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.id === targetOup.id)).toBe(false);
  });

  it("UPP-OUP-LIST-MEMBER-01 — Reject list as pending organisation admin user", async () => {
    const setupPb = createPbConnection();
    const setupUserPayload = userPayloadBuilder.forCreateRandomData();
    await setupPb.collection(usersCollectionName).create(setupUserPayload);
    await setupPb
      .collection(usersCollectionName)
      .authWithPassword(setupUserPayload.email, setupUserPayload.password);

    const organisationRecord = await setupPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await setupPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: actorRecord.id,
        role: "admin",
        status: "pending",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await setupPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "pending",
      }),
    );

    const list = await actorPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.id === targetOup.id)).toBe(false);
    expect(list.some((row) => row.userId === actorRecord.id)).toBe(true);
  });

  it("UPP-OUP-LIST-MEMBER-02 — Allow list as approved organisation admin user", async () => {
    const setupPb = createPbConnection();
    const setupUserPayload = userPayloadBuilder.forCreateRandomData();
    await setupPb.collection(usersCollectionName).create(setupUserPayload);
    await setupPb
      .collection(usersCollectionName)
      .authWithPassword(setupUserPayload.email, setupUserPayload.password);

    const organisationRecord = await setupPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await setupPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: actorRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await setupPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "pending",
      }),
    );

    const list = await actorPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.id === targetOup.id)).toBe(true);
    expect(list.length).toBeGreaterThanOrEqual(2);
  });

  it("UPP-OUP-LIST-MEMBER-03 — Reject list as blocked organisation admin user", async () => {
    const setupPb = createPbConnection();
    const setupUserPayload = userPayloadBuilder.forCreateRandomData();
    await setupPb.collection(usersCollectionName).create(setupUserPayload);
    await setupPb
      .collection(usersCollectionName)
      .authWithPassword(setupUserPayload.email, setupUserPayload.password);

    const organisationRecord = await setupPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await setupPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: actorRecord.id,
        role: "admin",
        status: "blocked",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await setupPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "pending",
      }),
    );

    const list = await actorPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.id === targetOup.id)).toBe(false);
    expect(list.some((row) => row.userId === actorRecord.id)).toBe(true);
  });

  it("UPP-OUP-LIST-MEMBER-04 — Reject list as pending organisation standard user", async () => {
    const setupPb = createPbConnection();
    const setupUserPayload = userPayloadBuilder.forCreateRandomData();
    await setupPb.collection(usersCollectionName).create(setupUserPayload);
    await setupPb
      .collection(usersCollectionName)
      .authWithPassword(setupUserPayload.email, setupUserPayload.password);

    const organisationRecord = await setupPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await setupPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: actorRecord.id,
        role: "standard",
        status: "pending",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await setupPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "pending",
      }),
    );

    const list = await actorPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.id === targetOup.id)).toBe(false);
    expect(list.some((row) => row.userId === actorRecord.id)).toBe(true);
  });

  it("UPP-OUP-LIST-MEMBER-05 — Allow list as approved organisation standard user", async () => {
    const setupPb = createPbConnection();
    const setupUserPayload = userPayloadBuilder.forCreateRandomData();
    await setupPb.collection(usersCollectionName).create(setupUserPayload);
    await setupPb
      .collection(usersCollectionName)
      .authWithPassword(setupUserPayload.email, setupUserPayload.password);

    const organisationRecord = await setupPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await setupPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: actorRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await setupPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "pending",
      }),
    );

    const list = await actorPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.id === targetOup.id)).toBe(true);
    expect(list.length).toBeGreaterThanOrEqual(2);
  });

  it("UPP-OUP-LIST-MEMBER-06 — Reject list as blocked organisation standard user", async () => {
    const setupPb = createPbConnection();
    const setupUserPayload = userPayloadBuilder.forCreateRandomData();
    await setupPb.collection(usersCollectionName).create(setupUserPayload);
    await setupPb
      .collection(usersCollectionName)
      .authWithPassword(setupUserPayload.email, setupUserPayload.password);

    const organisationRecord = await setupPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb
      .collection(usersCollectionName)
      .authWithPassword(actorPayload.email, actorPayload.password);

    await setupPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: actorRecord.id,
        role: "standard",
        status: "blocked",
      }),
    );

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await setupPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "pending",
      }),
    );

    const list = await actorPb.collection(organisationUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.id === targetOup.id)).toBe(false);
    expect(list.some((row) => row.userId === actorRecord.id)).toBe(true);
  });

  it("UPP-OUP-LIST-NON-MEMBER-01 — Reject list as any any user", async () => {
    const setupPb = createPbConnection();
    const setupUserPayload = userPayloadBuilder.forCreateRandomData();
    await setupPb.collection(usersCollectionName).create(setupUserPayload);
    await setupPb
      .collection(usersCollectionName)
      .authWithPassword(setupUserPayload.email, setupUserPayload.password);

    const organisationRecord = await setupPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const targetOup = await setupPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const nonMemberPb = createPbConnection();
    const nonMemberPayload = userPayloadBuilder.forCreateRandomData();
    await nonMemberPb.collection(usersCollectionName).create(nonMemberPayload);
    await nonMemberPb
      .collection(usersCollectionName)
      .authWithPassword(nonMemberPayload.email, nonMemberPayload.password);

    const list = await nonMemberPb
      .collection(organisationUserPermissionsCollectionName)
      .getFullList();
    expect(list.some((row) => row.id === targetOup.id)).toBe(false);
    expect(list.every((row) => row.userId !== targetUserRecord.id)).toBe(true);
  });
});
