/** UPP-OUP-LIST-OWN-*: organisation members may list organisationUserPermissions rows visible to their membership. */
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

    const organisation1Record = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());
    const organisation2Record = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const approvedOrg1AdminPb = createPbConnection();
    const approvedOrg1AdminPayload = userPayloadBuilder.forCreateRandomData();
    const approvedOrg1AdminRecord = await approvedOrg1AdminPb
      .collection(usersCollectionName)
      .create(approvedOrg1AdminPayload);
    await approvedOrg1AdminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedOrg1AdminPayload.email, approvedOrg1AdminPayload.password);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        userId: approvedOrg1AdminRecord.id,
        orgId: organisation1Record.id,
        role: "admin",
        status: "approved",
      }),
    );

    const pendingOrg1AdminPb = createPbConnection();
    const pendingOrg1AdminPayload = userPayloadBuilder.forCreateRandomData();
    const pendingOrg1AdminRecord = await pendingOrg1AdminPb
      .collection(usersCollectionName)
      .create(pendingOrg1AdminPayload);
    await pendingOrg1AdminPb
      .collection(usersCollectionName)
      .authWithPassword(pendingOrg1AdminPayload.email, pendingOrg1AdminPayload.password);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        userId: pendingOrg1AdminRecord.id,
        orgId: organisation1Record.id,
        role: "admin",
        status: "pending",
      }),
    );

    const blockedOrg1AdminPb = createPbConnection();
    const blockedOrg1AdminPayload = userPayloadBuilder.forCreateRandomData();
    const blockedOrg1AdminRecord = await blockedOrg1AdminPb
      .collection(usersCollectionName)
      .create(blockedOrg1AdminPayload);
    await blockedOrg1AdminPb
      .collection(usersCollectionName)
      .authWithPassword(blockedOrg1AdminPayload.email, blockedOrg1AdminPayload.password);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        userId: blockedOrg1AdminRecord.id,
        orgId: organisation1Record.id,
        role: "admin",
        status: "blocked",
      }),
    );

    const approvedOrg2AdminPb = createPbConnection();
    const approvedOrg2AdminPayload = userPayloadBuilder.forCreateRandomData();
    const approvedOrg2AdminRecord = await approvedOrg2AdminPb
      .collection(usersCollectionName)
      .create(approvedOrg2AdminPayload);
    await approvedOrg2AdminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedOrg2AdminPayload.email, approvedOrg2AdminPayload.password);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        userId: approvedOrg2AdminRecord.id,
        orgId: organisation2Record.id,
        role: "admin",
        status: "approved",
      }),
    );

    await expect(
      superadminUserPb.collection(organisationUserPermissionsCollectionName).getFullList(),
    ).resolves.toHaveLength(4);
    await expect(
      approvedOrg1AdminPb.collection(organisationUserPermissionsCollectionName).getFullList(),
    ).resolves.toHaveLength(3);
    await expect(
      pendingOrg1AdminPb.collection(organisationUserPermissionsCollectionName).getFullList(),
    ).resolves.toHaveLength(1);
    await expect(
      blockedOrg1AdminPb.collection(organisationUserPermissionsCollectionName).getFullList(),
    ).resolves.toHaveLength(1);
    await expect(
      approvedOrg2AdminPb.collection(organisationUserPermissionsCollectionName).getFullList(),
    ).resolves.toHaveLength(1);
  });

  it("UPP-OUP-LIST-OWN-02 — Allow list as any organisation standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisation1Record = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());
    const organisation2Record = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const approvedOrg1StandardPb = createPbConnection();
    const approvedOrg1StandardPayload = userPayloadBuilder.forCreateRandomData();
    const approvedOrg1StandardRecord = await approvedOrg1StandardPb
      .collection(usersCollectionName)
      .create(approvedOrg1StandardPayload);
    await approvedOrg1StandardPb
      .collection(usersCollectionName)
      .authWithPassword(approvedOrg1StandardPayload.email, approvedOrg1StandardPayload.password);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        userId: approvedOrg1StandardRecord.id,
        orgId: organisation1Record.id,
        role: "standard",
        status: "approved",
      }),
    );

    const pendingOrg1StandardPb = createPbConnection();
    const pendingOrg1StandardPayload = userPayloadBuilder.forCreateRandomData();
    const pendingOrg1StandardRecord = await pendingOrg1StandardPb
      .collection(usersCollectionName)
      .create(pendingOrg1StandardPayload);
    await pendingOrg1StandardPb
      .collection(usersCollectionName)
      .authWithPassword(pendingOrg1StandardPayload.email, pendingOrg1StandardPayload.password);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        userId: pendingOrg1StandardRecord.id,
        orgId: organisation1Record.id,
        role: "standard",
        status: "pending",
      }),
    );

    const blockedOrg1StandardPb = createPbConnection();
    const blockedOrg1StandardPayload = userPayloadBuilder.forCreateRandomData();
    const blockedOrg1StandardRecord = await blockedOrg1StandardPb
      .collection(usersCollectionName)
      .create(blockedOrg1StandardPayload);
    await blockedOrg1StandardPb
      .collection(usersCollectionName)
      .authWithPassword(blockedOrg1StandardPayload.email, blockedOrg1StandardPayload.password);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        userId: blockedOrg1StandardRecord.id,
        orgId: organisation1Record.id,
        role: "standard",
        status: "blocked",
      }),
    );

    const approvedOrg2StandardPb = createPbConnection();
    const approvedOrg2StandardPayload = userPayloadBuilder.forCreateRandomData();
    const approvedOrg2StandardRecord = await approvedOrg2StandardPb
      .collection(usersCollectionName)
      .create(approvedOrg2StandardPayload);
    await approvedOrg2StandardPb
      .collection(usersCollectionName)
      .authWithPassword(approvedOrg2StandardPayload.email, approvedOrg2StandardPayload.password);

    await superadminUserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        userId: approvedOrg2StandardRecord.id,
        orgId: organisation2Record.id,
        role: "standard",
        status: "approved",
      }),
    );

    await expect(
      superadminUserPb.collection(organisationUserPermissionsCollectionName).getFullList(),
    ).resolves.toHaveLength(4);
    await expect(
      approvedOrg1StandardPb.collection(organisationUserPermissionsCollectionName).getFullList(),
    ).resolves.toHaveLength(3);
    await expect(
      pendingOrg1StandardPb.collection(organisationUserPermissionsCollectionName).getFullList(),
    ).resolves.toHaveLength(1);
    await expect(
      blockedOrg1StandardPb.collection(organisationUserPermissionsCollectionName).getFullList(),
    ).resolves.toHaveLength(1);
    await expect(
      approvedOrg2StandardPb.collection(organisationUserPermissionsCollectionName).getFullList(),
    ).resolves.toHaveLength(1);
  });
});