/** UPP-ORG-*-ISOLATION-*: organisation members cannot create orgs or mutate other organisations. */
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
  organisationUserPermissionsCollectionName,
  organisationUserPermissionsPayloadBuilder,
  organisationsCollectionName,
  organisationsPayloadBuilder,
} from "@repo/user-permissions-organisation-pb-ts-helpers";
import {
  PocketBase,
  superusersCollectionName,
  userPayloadBuilder,
  usersCollectionName,
} from "@repo/pocketbase-ts-helpers";
import fse from "fs-extra";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { sourceTestBuildDirPath } from "../_testConstants";
import { userPermissionsOrganisationMatrixTestsMetadata } from "./_userPermissionsOrganisationMatrixTestsMetadata";

const testMetadata =
  userPermissionsOrganisationMatrixTestsMetadata.userPermissionsMatrixOrganisationsCollectionIsolation;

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

  it("UPP-ORG-CREATE-ISOLATION-01 — Reject create as approved organisation superadmin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisation1Payload = organisationsPayloadBuilder.forCreateRandomData();
    const organisation1Record = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisation1Payload);

    const orgSuperadminUserPb = createPbConnection();
    const orgSuperadminUserPayload = userPayloadBuilder.forCreateRandomData();
    const orgSuperadminUserRecord = await orgSuperadminUserPb
      .collection(usersCollectionName)
      .create(orgSuperadminUserPayload);
    await orgSuperadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(orgSuperadminUserPayload.email, orgSuperadminUserPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(organisationUserPermissionsCollectionName).create({
      organisationId: organisation1Record.id,
      userId: orgSuperadminUserRecord.id,
      role: "superadmin",
      status: "approved",
    });

    const organisation2Payload = organisationsPayloadBuilder.forCreateRandomData();
    await expect(
      orgSuperadminUserPb.collection(organisationsCollectionName).create(organisation2Payload),
    ).rejects.toThrow();
  });

  it("UPP-ORG-CREATE-ISOLATION-02 — Reject create as approved organisation admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisation1Payload = organisationsPayloadBuilder.forCreateRandomData();
    const organisation1Record = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisation1Payload);

    const orgAdminUserPb = createPbConnection();
    const orgAdminUserPayload = userPayloadBuilder.forCreateRandomData();
    const orgAdminUserRecord = await orgAdminUserPb
      .collection(usersCollectionName)
      .create(orgAdminUserPayload);
    await orgAdminUserPb
      .collection(usersCollectionName)
      .authWithPassword(orgAdminUserPayload.email, orgAdminUserPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisation1Record.id,
        userId: orgAdminUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const organisation2Payload = organisationsPayloadBuilder.forCreateRandomData();
    await expect(
      orgAdminUserPb.collection(organisationsCollectionName).create(organisation2Payload),
    ).rejects.toThrow();
  });

  it("UPP-ORG-UPDATE-ISOLATION-01 — Reject update as approved organisation superadmin user for a different organisation", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisation1Payload = organisationsPayloadBuilder.forCreateRandomData();
    const organisation1Record = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisation1Payload);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const organisation2Payload = organisationsPayloadBuilder.forCreateRandomData();
    const organisation2Record = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisation2Payload);

    const orgSuperadminUserPb = createPbConnection();
    const orgSuperadminUserPayload = userPayloadBuilder.forCreateRandomData();
    const orgSuperadminUserRecord = await orgSuperadminUserPb
      .collection(usersCollectionName)
      .create(orgSuperadminUserPayload);
    await orgSuperadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(orgSuperadminUserPayload.email, orgSuperadminUserPayload.password);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create({
      organisationId: organisation1Record.id,
      userId: orgSuperadminUserRecord.id,
      role: "superadmin",
      status: "approved",
    });

    await expect(
      orgSuperadminUserPb
        .collection(organisationsCollectionName)
        .update(organisation2Record.id, { ...organisation2Payload, name: "Updated Organisation" }),
    ).rejects.toThrow();
  });

  it("UPP-ORG-UPDATE-ISOLATION-02 — Reject update as approved organisation admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisation1Payload = organisationsPayloadBuilder.forCreateRandomData();
    const organisation1Record = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisation1Payload);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const organisation2Payload = organisationsPayloadBuilder.forCreateRandomData();
    const organisation2Record = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisation2Payload);

    const orgAdminUserPb = createPbConnection();
    const orgAdminUserPayload = userPayloadBuilder.forCreateRandomData();
    const orgAdminUserRecord = await orgAdminUserPb
      .collection(usersCollectionName)
      .create(orgAdminUserPayload);
    await orgAdminUserPb
      .collection(usersCollectionName)
      .authWithPassword(orgAdminUserPayload.email, orgAdminUserPayload.password);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisation1Record.id,
        userId: orgAdminUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    await expect(
      orgAdminUserPb
        .collection(organisationsCollectionName)
        .update(organisation2Record.id, { ...organisation2Payload, name: "Updated Organisation" }),
    ).rejects.toThrow();
  });

  it("UPP-ORG-DELETE-ISOLATION-01 — Reject delete as approved organisation superadmin user for a different organisation", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisation1Payload = organisationsPayloadBuilder.forCreateRandomData();
    const organisation1Record = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisation1Payload);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const organisation2Payload = organisationsPayloadBuilder.forCreateRandomData();
    const organisation2Record = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisation2Payload);

    const orgSuperadminUserPb = createPbConnection();
    const orgSuperadminUserPayload = userPayloadBuilder.forCreateRandomData();
    const orgSuperadminUserRecord = await orgSuperadminUserPb
      .collection(usersCollectionName)
      .create(orgSuperadminUserPayload);
    await orgSuperadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(orgSuperadminUserPayload.email, orgSuperadminUserPayload.password);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create({
      organisationId: organisation1Record.id,
      userId: orgSuperadminUserRecord.id,
      role: "superadmin",
      status: "approved",
    });

    await expect(
      orgSuperadminUserPb.collection(organisationsCollectionName).delete(organisation2Record.id),
    ).rejects.toThrow();
  });

  it("UPP-ORG-DELETE-ISOLATION-02 — Reject delete as approved organisation admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisation1Payload = organisationsPayloadBuilder.forCreateRandomData();
    const organisation1Record = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisation1Payload);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const organisation2Payload = organisationsPayloadBuilder.forCreateRandomData();
    const organisation2Record = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisation2Payload);

    const orgAdminUserPb = createPbConnection();
    const orgAdminUserPayload = userPayloadBuilder.forCreateRandomData();
    const orgAdminUserRecord = await orgAdminUserPb
      .collection(usersCollectionName)
      .create(orgAdminUserPayload);
    await orgAdminUserPb
      .collection(usersCollectionName)
      .authWithPassword(orgAdminUserPayload.email, orgAdminUserPayload.password);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisation1Record.id,
        userId: orgAdminUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    await expect(
      orgAdminUserPb.collection(organisationsCollectionName).delete(organisation2Record.id),
    ).rejects.toThrow();
  });
});