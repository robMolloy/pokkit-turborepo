/** UPP-ORG-VIEW-*: organisations collection view permission matrix. */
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
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationCollectionView;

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

  it("UPP-ORG-VIEW-GLOBAL-01 — Allow view as any superadmin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);
    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb.collection(organisationsCollectionName).create(organisationPayload);
    const viewed = await superadminUserPb.collection(organisationsCollectionName).getOne(organisationRecord.id);
    expect(viewed).toMatchObject(organisationPayload);
  });

  it("UPP-ORG-VIEW-GLOBAL-02 — Reject view as pending global admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);
    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb.collection(usersCollectionName).authWithPassword(actorPayload.email, actorPayload.password);
    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({ userId: actorRecord.id, role: "admin", status: "pending" }),
    );
    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb.collection(organisationsCollectionName).create(organisationPayload);
    await expect(actorPb.collection(organisationsCollectionName).getOne(organisationRecord.id)).rejects.toThrow();
  });

  it("UPP-ORG-VIEW-GLOBAL-03 — Allow view as approved global admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);
    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb.collection(usersCollectionName).authWithPassword(actorPayload.email, actorPayload.password);
    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({ userId: actorRecord.id, role: "admin", status: "approved" }),
    );
    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb.collection(organisationsCollectionName).create(organisationPayload);
    const viewed = await actorPb.collection(organisationsCollectionName).getOne(organisationRecord.id);
    expect(viewed).toMatchObject(organisationPayload);
  });

  it("UPP-ORG-VIEW-GLOBAL-04 — Reject view as blocked global admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);
    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb.collection(usersCollectionName).authWithPassword(actorPayload.email, actorPayload.password);
    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({ userId: actorRecord.id, role: "admin", status: "blocked" }),
    );
    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb.collection(organisationsCollectionName).create(organisationPayload);
    await expect(actorPb.collection(organisationsCollectionName).getOne(organisationRecord.id)).rejects.toThrow();
  });

  it("UPP-ORG-VIEW-GLOBAL-05 — Reject view as pending global standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);
    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb.collection(usersCollectionName).authWithPassword(actorPayload.email, actorPayload.password);
    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({ userId: actorRecord.id, role: "standard", status: "pending" }),
    );
    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb.collection(organisationsCollectionName).create(organisationPayload);
    await expect(actorPb.collection(organisationsCollectionName).getOne(organisationRecord.id)).rejects.toThrow();
  });

  it("UPP-ORG-VIEW-GLOBAL-06 — Allow view as approved global standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);
    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb.collection(usersCollectionName).authWithPassword(actorPayload.email, actorPayload.password);
    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({ userId: actorRecord.id, role: "standard", status: "approved" }),
    );
    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb.collection(organisationsCollectionName).create(organisationPayload);
    const viewed = await actorPb.collection(organisationsCollectionName).getOne(organisationRecord.id);
    expect(viewed).toMatchObject(organisationPayload);
  });

  it("UPP-ORG-VIEW-GLOBAL-07 — Reject view as blocked global standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);
    const actorPb = createPbConnection();
    const actorPayload = userPayloadBuilder.forCreateRandomData();
    const actorRecord = await actorPb.collection(usersCollectionName).create(actorPayload);
    await actorPb.collection(usersCollectionName).authWithPassword(actorPayload.email, actorPayload.password);
    await superadminUserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({ userId: actorRecord.id, role: "standard", status: "blocked" }),
    );
    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb.collection(organisationsCollectionName).create(organisationPayload);
    await expect(actorPb.collection(organisationsCollectionName).getOne(organisationRecord.id)).rejects.toThrow();
  });

  it("UPP-ORG-VIEW-MEMBER-01 — Allow view as pending organisation admin user", async () => {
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
    await actorUserPb.collection(usersCollectionName).authWithPassword(actorUserPayload.email, actorUserPayload.password);
    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({ orgId: organisationRecord.id, userId: actorUserRecord.id, role: "admin", status: "pending" }),
    );
    const organisationPayload = organisationsPayloadBuilder.forCreateData({ name: organisationRecord.name, description: organisationRecord.description });
    const viewed = await actorUserPb.collection(organisationsCollectionName).getOne(organisationRecord.id);
    expect(viewed.id).toBe(organisationRecord.id);
  });

  it("UPP-ORG-VIEW-MEMBER-02 — Allow view as approved organisation admin user", async () => {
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
    await actorUserPb.collection(usersCollectionName).authWithPassword(actorUserPayload.email, actorUserPayload.password);
    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({ orgId: organisationRecord.id, userId: actorUserRecord.id, role: "admin", status: "approved" }),
    );
    const organisationPayload = organisationsPayloadBuilder.forCreateData({ name: organisationRecord.name, description: organisationRecord.description });
    const viewed = await actorUserPb.collection(organisationsCollectionName).getOne(organisationRecord.id);
    expect(viewed.id).toBe(organisationRecord.id);
  });

  it("UPP-ORG-VIEW-MEMBER-03 — Allow view as blocked organisation admin user", async () => {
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
    await actorUserPb.collection(usersCollectionName).authWithPassword(actorUserPayload.email, actorUserPayload.password);
    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({ orgId: organisationRecord.id, userId: actorUserRecord.id, role: "admin", status: "blocked" }),
    );
    const organisationPayload = organisationsPayloadBuilder.forCreateData({ name: organisationRecord.name, description: organisationRecord.description });
    const viewed = await actorUserPb.collection(organisationsCollectionName).getOne(organisationRecord.id);
    expect(viewed.id).toBe(organisationRecord.id);
  });

  it("UPP-ORG-VIEW-MEMBER-04 — Reject view as pending organisation standard user", async () => {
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
    await actorUserPb.collection(usersCollectionName).authWithPassword(actorUserPayload.email, actorUserPayload.password);
    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({ orgId: organisationRecord.id, userId: actorUserRecord.id, role: "standard", status: "pending" }),
    );
    const organisationPayload = organisationsPayloadBuilder.forCreateData({ name: organisationRecord.name, description: organisationRecord.description });
    await expect(actorUserPb.collection(organisationsCollectionName).getOne(organisationRecord.id)).rejects.toThrow();
  });

  it("UPP-ORG-VIEW-MEMBER-05 — Allow view as approved organisation standard user", async () => {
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
    await actorUserPb.collection(usersCollectionName).authWithPassword(actorUserPayload.email, actorUserPayload.password);
    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({ orgId: organisationRecord.id, userId: actorUserRecord.id, role: "standard", status: "approved" }),
    );
    const organisationPayload = organisationsPayloadBuilder.forCreateData({ name: organisationRecord.name, description: organisationRecord.description });
    const viewed = await actorUserPb.collection(organisationsCollectionName).getOne(organisationRecord.id);
    expect(viewed.id).toBe(organisationRecord.id);
  });

  it("UPP-ORG-VIEW-MEMBER-06 — Reject view as blocked organisation standard user", async () => {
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
    await actorUserPb.collection(usersCollectionName).authWithPassword(actorUserPayload.email, actorUserPayload.password);
    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({ orgId: organisationRecord.id, userId: actorUserRecord.id, role: "standard", status: "blocked" }),
    );
    const organisationPayload = organisationsPayloadBuilder.forCreateData({ name: organisationRecord.name, description: organisationRecord.description });
    await expect(actorUserPb.collection(organisationsCollectionName).getOne(organisationRecord.id)).rejects.toThrow();
  });


});
