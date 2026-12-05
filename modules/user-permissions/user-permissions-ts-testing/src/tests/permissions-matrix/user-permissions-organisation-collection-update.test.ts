/** UPP-ORG-UPDATE-*: organisations collection update permission matrix. */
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
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationCollectionUpdate;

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

  it("UPP-ORG-UPDATE-GLOBAL-01 — Allow update as any superadmin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);
    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb.collection(organisationsCollectionName).create(organisationPayload);
    const updatedOrganisationPayload = { ...organisationPayload, name: "Updated Organisation" };
    const updated = await superadminUserPb.collection(organisationsCollectionName).update(organisationRecord.id, updatedOrganisationPayload);
    expect(updated).toMatchObject(updatedOrganisationPayload);
  });

  it("UPP-ORG-UPDATE-GLOBAL-02 — Reject update as pending global admin user", async () => {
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
    const updatedOrganisationPayload = { ...organisationPayload, name: "Updated Organisation" };
    await expect(actorPb.collection(organisationsCollectionName).update(organisationRecord.id, updatedOrganisationPayload)).rejects.toThrow();
  });

  it("UPP-ORG-UPDATE-GLOBAL-03 — Reject update as approved global admin user", async () => {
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
    const updatedOrganisationPayload = { ...organisationPayload, name: "Updated Organisation" };
    await expect(actorPb.collection(organisationsCollectionName).update(organisationRecord.id, updatedOrganisationPayload)).rejects.toThrow();
  });

  it("UPP-ORG-UPDATE-GLOBAL-04 — Reject update as blocked global admin user", async () => {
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
    const updatedOrganisationPayload = { ...organisationPayload, name: "Updated Organisation" };
    await expect(actorPb.collection(organisationsCollectionName).update(organisationRecord.id, updatedOrganisationPayload)).rejects.toThrow();
  });

  it("UPP-ORG-UPDATE-GLOBAL-05 — Reject update as pending global standard user", async () => {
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
    const updatedOrganisationPayload = { ...organisationPayload, name: "Updated Organisation" };
    await expect(actorPb.collection(organisationsCollectionName).update(organisationRecord.id, updatedOrganisationPayload)).rejects.toThrow();
  });

  it("UPP-ORG-UPDATE-GLOBAL-06 — Reject update as approved global standard user", async () => {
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
    const updatedOrganisationPayload = { ...organisationPayload, name: "Updated Organisation" };
    await expect(actorPb.collection(organisationsCollectionName).update(organisationRecord.id, updatedOrganisationPayload)).rejects.toThrow();
  });

  it("UPP-ORG-UPDATE-GLOBAL-07 — Reject update as blocked global standard user", async () => {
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
    const updatedOrganisationPayload = { ...organisationPayload, name: "Updated Organisation" };
    await expect(actorPb.collection(organisationsCollectionName).update(organisationRecord.id, updatedOrganisationPayload)).rejects.toThrow();
  });

  it("UPP-ORG-UPDATE-MEMBER-01 — Reject update as pending organisation admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);
    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);
    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb.collection(usersCollectionName).create(actorUserPayload);
    await actorUserPb.collection(usersCollectionName).authWithPassword(actorUserPayload.email, actorUserPayload.password);
    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({ orgId: organisationRecord.id, userId: actorUserRecord.id, role: "admin", status: "pending" }),
    );
    const updatedOrganisationPayload = { ...organisationPayload, name: "Updated Organisation" };
    await expect(actorUserPb.collection(organisationsCollectionName).update(organisationRecord.id, updatedOrganisationPayload)).rejects.toThrow();
  });

  it("UPP-ORG-UPDATE-MEMBER-02 — Allow update as approved organisation admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);
    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);
    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb.collection(usersCollectionName).create(actorUserPayload);
    await actorUserPb.collection(usersCollectionName).authWithPassword(actorUserPayload.email, actorUserPayload.password);
    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({ orgId: organisationRecord.id, userId: actorUserRecord.id, role: "admin", status: "approved" }),
    );
    const updatedOrganisationPayload = { ...organisationPayload, name: "Updated Organisation" };
    const updated = await actorUserPb.collection(organisationsCollectionName).update(organisationRecord.id, updatedOrganisationPayload);
    expect(updated).toMatchObject(updatedOrganisationPayload);
  });

  it("UPP-ORG-UPDATE-MEMBER-03 — Reject update as blocked organisation admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);
    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);
    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb.collection(usersCollectionName).create(actorUserPayload);
    await actorUserPb.collection(usersCollectionName).authWithPassword(actorUserPayload.email, actorUserPayload.password);
    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({ orgId: organisationRecord.id, userId: actorUserRecord.id, role: "admin", status: "blocked" }),
    );
    const updatedOrganisationPayload = { ...organisationPayload, name: "Updated Organisation" };
    await expect(actorUserPb.collection(organisationsCollectionName).update(organisationRecord.id, updatedOrganisationPayload)).rejects.toThrow();
  });

  it("UPP-ORG-UPDATE-MEMBER-04 — Reject update as pending organisation standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);
    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);
    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb.collection(usersCollectionName).create(actorUserPayload);
    await actorUserPb.collection(usersCollectionName).authWithPassword(actorUserPayload.email, actorUserPayload.password);
    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({ orgId: organisationRecord.id, userId: actorUserRecord.id, role: "standard", status: "pending" }),
    );
    const updatedOrganisationPayload = { ...organisationPayload, name: "Updated Organisation" };
    await expect(actorUserPb.collection(organisationsCollectionName).update(organisationRecord.id, updatedOrganisationPayload)).rejects.toThrow();
  });

  it("UPP-ORG-UPDATE-MEMBER-05 — Reject update as approved organisation standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);
    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);
    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb.collection(usersCollectionName).create(actorUserPayload);
    await actorUserPb.collection(usersCollectionName).authWithPassword(actorUserPayload.email, actorUserPayload.password);
    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({ orgId: organisationRecord.id, userId: actorUserRecord.id, role: "standard", status: "approved" }),
    );
    const updatedOrganisationPayload = { ...organisationPayload, name: "Updated Organisation" };
    await expect(actorUserPb.collection(organisationsCollectionName).update(organisationRecord.id, updatedOrganisationPayload)).rejects.toThrow();
  });

  it("UPP-ORG-UPDATE-MEMBER-06 — Reject update as blocked organisation standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);
    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);
    const actorUserPb = createPbConnection();
    const actorUserPayload = userPayloadBuilder.forCreateRandomData();
    const actorUserRecord = await actorUserPb.collection(usersCollectionName).create(actorUserPayload);
    await actorUserPb.collection(usersCollectionName).authWithPassword(actorUserPayload.email, actorUserPayload.password);
    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({ orgId: organisationRecord.id, userId: actorUserRecord.id, role: "standard", status: "blocked" }),
    );
    const updatedOrganisationPayload = { ...organisationPayload, name: "Updated Organisation" };
    await expect(actorUserPb.collection(organisationsCollectionName).update(organisationRecord.id, updatedOrganisationPayload)).rejects.toThrow();
  });


});
