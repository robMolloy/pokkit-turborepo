/** UPP-OUP-LIST-OWN-*: organisation members may list their own organisationUserPermissions rows. */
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
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionListOwn;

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

  it("UPP-OUP-LIST-OWN-01 — Allow list as any organisation admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const orgAdminPb = createPbConnection();
    const orgAdminPayload = userPayloadBuilder.forCreateRandomData();
    const orgAdminRecord = await orgAdminPb.collection(usersCollectionName).create(orgAdminPayload);
    await orgAdminPb
      .collection(usersCollectionName)
      .authWithPassword(orgAdminPayload.email, orgAdminPayload.password);

    const ownOup = await superadminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: orgAdminRecord.id,
          role: "admin",
          status: "approved",
        }),
      );

    const otherUserRecord = await superadminUserPb
      .collection(usersCollectionName)
      .create(userPayloadBuilder.forCreateRandomData());
    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: otherUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await orgAdminPb
      .collection(organisationUserPermissionsCollectionName)
      .getFullList({ filter: `userId = "${orgAdminRecord.id}"` });
    expect(list.some((row) => row.id === ownOup.id)).toBe(true);
    expect(list.every((row) => row.userId === orgAdminRecord.id)).toBe(true);
  });

  it("UPP-OUP-LIST-OWN-02 — Allow list as any organisation standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const orgStandardPb = createPbConnection();
    const orgStandardPayload = userPayloadBuilder.forCreateRandomData();
    const orgStandardRecord = await orgStandardPb
      .collection(usersCollectionName)
      .create(orgStandardPayload);
    await orgStandardPb
      .collection(usersCollectionName)
      .authWithPassword(orgStandardPayload.email, orgStandardPayload.password);

    const ownOup = await superadminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: orgStandardRecord.id,
          role: "standard",
          status: "pending",
        }),
      );

    const otherUserRecord = await superadminUserPb
      .collection(usersCollectionName)
      .create(userPayloadBuilder.forCreateRandomData());
    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: otherUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const list = await orgStandardPb
      .collection(organisationUserPermissionsCollectionName)
      .getFullList({ filter: `userId = "${orgStandardRecord.id}"` });
    expect(list.some((row) => row.id === ownOup.id)).toBe(true);
    expect(list.every((row) => row.userId === orgStandardRecord.id)).toBe(true);
  });
});