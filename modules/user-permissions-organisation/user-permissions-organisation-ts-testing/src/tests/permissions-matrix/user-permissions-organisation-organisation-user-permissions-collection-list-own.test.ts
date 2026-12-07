/** UPP-OUP-LIST-OWN-*: users may list their own organisationUserPermissions row at any organisation status. */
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
  type TOrganisationUserPermissionsCreatePayload,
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
  userPermissionsOrganisationMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionListOwn;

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

  it("UPP-OUP-LIST-OWN-01 — Allow list as any organisation superadmin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const pendingOrgSuperadminUserPb = createPbConnection();
    const pendingOrgSuperadminUserPayload = userPayloadBuilder.forCreateRandomData();
    const pendingOrgSuperadminUserRecord = await pendingOrgSuperadminUserPb
      .collection(usersCollectionName)
      .create(pendingOrgSuperadminUserPayload);
    await pendingOrgSuperadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        pendingOrgSuperadminUserPayload.email,
        pendingOrgSuperadminUserPayload.password,
      );

    const approvedOrgSuperadminUserPb = createPbConnection();
    const approvedOrgSuperadminUserPayload = userPayloadBuilder.forCreateRandomData();
    const approvedOrgSuperadminUserRecord = await approvedOrgSuperadminUserPb
      .collection(usersCollectionName)
      .create(approvedOrgSuperadminUserPayload);
    await approvedOrgSuperadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        approvedOrgSuperadminUserPayload.email,
        approvedOrgSuperadminUserPayload.password,
      );

    const blockedOrgSuperadminUserPb = createPbConnection();
    const blockedOrgSuperadminUserPayload = userPayloadBuilder.forCreateRandomData();
    const blockedOrgSuperadminUserRecord = await blockedOrgSuperadminUserPb
      .collection(usersCollectionName)
      .create(blockedOrgSuperadminUserPayload);
    await blockedOrgSuperadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        blockedOrgSuperadminUserPayload.email,
        blockedOrgSuperadminUserPayload.password,
      );

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: pendingOrgSuperadminUserRecord.id,
        role: "superadmin",
        status: "pending",
      } as unknown as TOrganisationUserPermissionsCreatePayload),
    );
    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: approvedOrgSuperadminUserRecord.id,
        role: "superadmin",
        status: "approved",
      } as unknown as TOrganisationUserPermissionsCreatePayload),
    );
    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: blockedOrgSuperadminUserRecord.id,
        role: "superadmin",
        status: "blocked",
      } as unknown as TOrganisationUserPermissionsCreatePayload),
    );

    const pendingList = await pendingOrgSuperadminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .getFullList();
    expect(
      pendingList.some(
        (row) =>
          row.userId === pendingOrgSuperadminUserRecord.id &&
          row.organisationId === organisationRecord.id,
      ),
    ).toBe(true);

    const approvedList = await approvedOrgSuperadminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .getFullList();
    expect(
      approvedList.some(
        (row) =>
          row.userId === approvedOrgSuperadminUserRecord.id &&
          row.organisationId === organisationRecord.id,
      ),
    ).toBe(true);

    const blockedList = await blockedOrgSuperadminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .getFullList();
    expect(
      blockedList.some(
        (row) =>
          row.userId === blockedOrgSuperadminUserRecord.id &&
          row.organisationId === organisationRecord.id,
      ),
    ).toBe(true);
  });

  it("UPP-OUP-LIST-OWN-02 — Allow list as any organisation admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const pendingOrgAdminUserPb = createPbConnection();
    const pendingOrgAdminUserPayload = userPayloadBuilder.forCreateRandomData();
    const pendingOrgAdminUserRecord = await pendingOrgAdminUserPb
      .collection(usersCollectionName)
      .create(pendingOrgAdminUserPayload);
    await pendingOrgAdminUserPb
      .collection(usersCollectionName)
      .authWithPassword(pendingOrgAdminUserPayload.email, pendingOrgAdminUserPayload.password);

    const approvedOrgAdminUserPb = createPbConnection();
    const approvedOrgAdminUserPayload = userPayloadBuilder.forCreateRandomData();
    const approvedOrgAdminUserRecord = await approvedOrgAdminUserPb
      .collection(usersCollectionName)
      .create(approvedOrgAdminUserPayload);
    await approvedOrgAdminUserPb
      .collection(usersCollectionName)
      .authWithPassword(approvedOrgAdminUserPayload.email, approvedOrgAdminUserPayload.password);

    const blockedOrgAdminUserPb = createPbConnection();
    const blockedOrgAdminUserPayload = userPayloadBuilder.forCreateRandomData();
    const blockedOrgAdminUserRecord = await blockedOrgAdminUserPb
      .collection(usersCollectionName)
      .create(blockedOrgAdminUserPayload);
    await blockedOrgAdminUserPb
      .collection(usersCollectionName)
      .authWithPassword(blockedOrgAdminUserPayload.email, blockedOrgAdminUserPayload.password);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: pendingOrgAdminUserRecord.id,
        role: "admin",
        status: "pending",
      }),
    );
    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: approvedOrgAdminUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );
    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: blockedOrgAdminUserRecord.id,
        role: "admin",
        status: "blocked",
      }),
    );

    const pendingList = await pendingOrgAdminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .getFullList();
    expect(
      pendingList.some(
        (row) =>
          row.userId === pendingOrgAdminUserRecord.id &&
          row.organisationId === organisationRecord.id,
      ),
    ).toBe(true);

    const approvedList = await approvedOrgAdminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .getFullList();
    expect(
      approvedList.some(
        (row) =>
          row.userId === approvedOrgAdminUserRecord.id &&
          row.organisationId === organisationRecord.id,
      ),
    ).toBe(true);

    const blockedList = await blockedOrgAdminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .getFullList();
    expect(
      blockedList.some(
        (row) =>
          row.userId === blockedOrgAdminUserRecord.id &&
          row.organisationId === organisationRecord.id,
      ),
    ).toBe(true);
  });

  it("UPP-OUP-LIST-OWN-03 — Allow list as any organisation standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const pendingOrgStandardUserPb = createPbConnection();
    const pendingOrgStandardUserPayload = userPayloadBuilder.forCreateRandomData();
    const pendingOrgStandardUserRecord = await pendingOrgStandardUserPb
      .collection(usersCollectionName)
      .create(pendingOrgStandardUserPayload);
    await pendingOrgStandardUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        pendingOrgStandardUserPayload.email,
        pendingOrgStandardUserPayload.password,
      );

    const approvedOrgStandardUserPb = createPbConnection();
    const approvedOrgStandardUserPayload = userPayloadBuilder.forCreateRandomData();
    const approvedOrgStandardUserRecord = await approvedOrgStandardUserPb
      .collection(usersCollectionName)
      .create(approvedOrgStandardUserPayload);
    await approvedOrgStandardUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        approvedOrgStandardUserPayload.email,
        approvedOrgStandardUserPayload.password,
      );

    const blockedOrgStandardUserPb = createPbConnection();
    const blockedOrgStandardUserPayload = userPayloadBuilder.forCreateRandomData();
    const blockedOrgStandardUserRecord = await blockedOrgStandardUserPb
      .collection(usersCollectionName)
      .create(blockedOrgStandardUserPayload);
    await blockedOrgStandardUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        blockedOrgStandardUserPayload.email,
        blockedOrgStandardUserPayload.password,
      );

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: pendingOrgStandardUserRecord.id,
        role: "standard",
        status: "pending",
      }),
    );
    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: approvedOrgStandardUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );
    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: blockedOrgStandardUserRecord.id,
        role: "standard",
        status: "blocked",
      }),
    );

    const pendingList = await pendingOrgStandardUserPb
      .collection(organisationUserPermissionsCollectionName)
      .getFullList();
    expect(
      pendingList.some(
        (row) =>
          row.userId === pendingOrgStandardUserRecord.id &&
          row.organisationId === organisationRecord.id,
      ),
    ).toBe(true);

    const approvedList = await approvedOrgStandardUserPb
      .collection(organisationUserPermissionsCollectionName)
      .getFullList();
    expect(
      approvedList.some(
        (row) =>
          row.userId === approvedOrgStandardUserRecord.id &&
          row.organisationId === organisationRecord.id,
      ),
    ).toBe(true);

    const blockedList = await blockedOrgStandardUserPb
      .collection(organisationUserPermissionsCollectionName)
      .getFullList();
    expect(
      blockedList.some(
        (row) =>
          row.userId === blockedOrgStandardUserRecord.id &&
          row.organisationId === organisationRecord.id,
      ),
    ).toBe(true);
  });
});