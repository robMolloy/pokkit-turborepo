/** UPP-ORG-*-ISOLATION-*: approved organisation admin cannot mutate organisations they do not belong to. */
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
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationCollectionIsolation;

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

  it("UPP-ORG-CREATE-ISOLATION-01 — Reject create as approved organisation admin user", async () => {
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

    const organisation1AdminUserPb = createPbConnection();
    const organisation1AdminUserPayload = userPayloadBuilder.forCreateRandomData();
    const organisation1AdminUserRecord = await organisation1AdminUserPb
      .collection(usersCollectionName)
      .create(organisation1AdminUserPayload);
    await organisation1AdminUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        organisation1AdminUserPayload.email,
        organisation1AdminUserPayload.password,
      );

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisation1Record.id,
        userId: organisation1AdminUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const organisation2Payload = organisationsPayloadBuilder.forCreateRandomData();
    await expect(
      organisation1AdminUserPb
        .collection(organisationsCollectionName)
        .create(organisation2Payload),
    ).rejects.toThrow();
  });

  it("UPP-ORG-UPDATE-ISOLATION-01 — Reject update as approved organisation admin user", async () => {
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

    const organisation2Payload = organisationsPayloadBuilder.forCreateRandomData();
    const organisation2Record = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisation2Payload);

    const organisation1AdminUserPb = createPbConnection();
    const organisation1AdminUserPayload = userPayloadBuilder.forCreateRandomData();
    const organisation1AdminUserRecord = await organisation1AdminUserPb
      .collection(usersCollectionName)
      .create(organisation1AdminUserPayload);
    await organisation1AdminUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        organisation1AdminUserPayload.email,
        organisation1AdminUserPayload.password,
      );

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisation1Record.id,
        userId: organisation1AdminUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    await expect(
      organisation1AdminUserPb.collection(organisationsCollectionName).update(organisation2Record.id, {
        ...organisation2Payload,
        name: "Updated Organisation",
      }),
    ).rejects.toThrow();
  });

  it("UPP-ORG-DELETE-ISOLATION-01 — Reject delete as approved organisation admin user", async () => {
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

    const organisation2Payload = organisationsPayloadBuilder.forCreateRandomData();
    const organisation2Record = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisation2Payload);

    const organisation1AdminUserPb = createPbConnection();
    const organisation1AdminUserPayload = userPayloadBuilder.forCreateRandomData();
    const organisation1AdminUserRecord = await organisation1AdminUserPb
      .collection(usersCollectionName)
      .create(organisation1AdminUserPayload);
    await organisation1AdminUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        organisation1AdminUserPayload.email,
        organisation1AdminUserPayload.password,
      );

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisation1Record.id,
        userId: organisation1AdminUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    await expect(
      organisation1AdminUserPb
        .collection(organisationsCollectionName)
        .delete(organisation2Record.id),
    ).rejects.toThrow();
  });
});