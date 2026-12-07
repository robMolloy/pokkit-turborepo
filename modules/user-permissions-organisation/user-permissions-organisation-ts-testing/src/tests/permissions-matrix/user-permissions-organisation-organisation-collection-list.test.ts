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
} from "@repo/user-permissions-global-pb-ts-helpers";
import {
  organisationUserPermissionsCollectionName,
  organisationsCollectionName,
  organisationUserPermissionsPayloadBuilder,
  organisationsPayloadBuilder,
  type TOrganisationUserPermissionsCreatePayload,
} from "@repo/user-permissions-organisation-pb-ts-helpers";
import {
  superusersCollectionName,
  userPayloadBuilder,
  usersCollectionName,
  PocketBase,
} from "@repo/pocketbase-ts-helpers";
import fse from "fs-extra";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { sourceTestBuildDirPath } from "../_testConstants";
import { userPermissionsOrganisationMatrixTestsMetadata } from "./_userPermissionsOrganisationMatrixTestsMetadata";

const testMetadata =
  userPermissionsOrganisationMatrixTestsMetadata.userPermissionsMatrixOrganisationsCollectionList;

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

  it("UPP-ORG-LIST-GLOBAL-01 — Allow list as approved global superadmin user", async () => {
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

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    const list = await superadminUserPb.collection(organisationsCollectionName).getFullList();
    expect(list.some((row) => row.id === organisationRecord.id)).toBe(true);
  });

  it("UPP-ORG-LIST-GLOBAL-02 — Reject list as pending global superadmin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const pendingSuperadminUserPb = createPbConnection();
    const pendingSuperadminUserPayload = userPayloadBuilder.forCreateRandomData();
    const pendingSuperadminUserRecord = await pendingSuperadminUserPb
      .collection(usersCollectionName)
      .create(pendingSuperadminUserPayload);
    await pendingSuperadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        pendingSuperadminUserPayload.email,
        pendingSuperadminUserPayload.password,
      );

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: pendingSuperadminUserRecord.id,
        role: "superadmin",
        status: "pending",
      }),
    );

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    const list = await pendingSuperadminUserPb.collection(organisationsCollectionName).getFullList();
    expect(list.some((row) => row.id === organisationRecord.id)).toBe(false);
  });

  it("UPP-ORG-LIST-GLOBAL-03 — Reject list as blocked global superadmin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const blockedSuperadminUserPb = createPbConnection();
    const blockedSuperadminUserPayload = userPayloadBuilder.forCreateRandomData();
    const blockedSuperadminUserRecord = await blockedSuperadminUserPb
      .collection(usersCollectionName)
      .create(blockedSuperadminUserPayload);
    await blockedSuperadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        blockedSuperadminUserPayload.email,
        blockedSuperadminUserPayload.password,
      );

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: blockedSuperadminUserRecord.id,
        role: "superadmin",
        status: "blocked",
      }),
    );

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    const list = await blockedSuperadminUserPb.collection(organisationsCollectionName).getFullList();
    expect(list.some((row) => row.id === organisationRecord.id)).toBe(false);
  });

  it("UPP-ORG-LIST-GLOBAL-04 — Reject list as pending global admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const adminUserPb = createPbConnection();
    const adminUserPayload = userPayloadBuilder.forCreateRandomData();
    const adminUserRecord = await adminUserPb
      .collection(usersCollectionName)
      .create(adminUserPayload);
    await adminUserPb
      .collection(usersCollectionName)
      .authWithPassword(adminUserPayload.email, adminUserPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: adminUserRecord.id,
        role: "admin",
        status: "pending",
      }),
    );

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    const list = await adminUserPb.collection(organisationsCollectionName).getFullList();
    expect(list.some((row) => row.id === organisationRecord.id)).toBe(false);
  });

  it("UPP-ORG-LIST-GLOBAL-05 — Allow list as approved global admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const adminUserPb = createPbConnection();
    const adminUserPayload = userPayloadBuilder.forCreateRandomData();
    const adminUserRecord = await adminUserPb
      .collection(usersCollectionName)
      .create(adminUserPayload);
    await adminUserPb
      .collection(usersCollectionName)
      .authWithPassword(adminUserPayload.email, adminUserPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: adminUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    const list = await adminUserPb.collection(organisationsCollectionName).getFullList();
    expect(list.some((row) => row.id === organisationRecord.id)).toBe(true);
  });

  it("UPP-ORG-LIST-GLOBAL-06 — Reject list as blocked global admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const adminUserPb = createPbConnection();
    const adminUserPayload = userPayloadBuilder.forCreateRandomData();
    const adminUserRecord = await adminUserPb
      .collection(usersCollectionName)
      .create(adminUserPayload);
    await adminUserPb
      .collection(usersCollectionName)
      .authWithPassword(adminUserPayload.email, adminUserPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: adminUserRecord.id,
        role: "admin",
        status: "blocked",
      }),
    );

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    const list = await adminUserPb.collection(organisationsCollectionName).getFullList();
    expect(list.some((row) => row.id === organisationRecord.id)).toBe(false);
  });

  it("UPP-ORG-LIST-GLOBAL-07 — Reject list as pending global standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const standardUserPb = createPbConnection();
    const standardUserPayload = userPayloadBuilder.forCreateRandomData();
    const standardUserRecord = await standardUserPb
      .collection(usersCollectionName)
      .create(standardUserPayload);
    await standardUserPb
      .collection(usersCollectionName)
      .authWithPassword(standardUserPayload.email, standardUserPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: standardUserRecord.id,
        role: "standard",
        status: "pending",
      }),
    );

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    const list = await standardUserPb.collection(organisationsCollectionName).getFullList();
    expect(list.some((row) => row.id === organisationRecord.id)).toBe(false);
  });

  it("UPP-ORG-LIST-GLOBAL-08 — Allow list as approved global standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const standardUserPb = createPbConnection();
    const standardUserPayload = userPayloadBuilder.forCreateRandomData();
    const standardUserRecord = await standardUserPb
      .collection(usersCollectionName)
      .create(standardUserPayload);
    await standardUserPb
      .collection(usersCollectionName)
      .authWithPassword(standardUserPayload.email, standardUserPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: standardUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    const list = await standardUserPb.collection(organisationsCollectionName).getFullList();
    expect(list.some((row) => row.id === organisationRecord.id)).toBe(true);
  });

  it("UPP-ORG-LIST-GLOBAL-09 — Reject list as blocked global standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const standardUserPb = createPbConnection();
    const standardUserPayload = userPayloadBuilder.forCreateRandomData();
    const standardUserRecord = await standardUserPb
      .collection(usersCollectionName)
      .create(standardUserPayload);
    await standardUserPb
      .collection(usersCollectionName)
      .authWithPassword(standardUserPayload.email, standardUserPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: standardUserRecord.id,
        role: "standard",
        status: "blocked",
      }),
    );

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    const list = await standardUserPb.collection(organisationsCollectionName).getFullList();
    expect(list.some((row) => row.id === organisationRecord.id)).toBe(false);
  });

  it("UPP-ORG-LIST-MEMBER-01 — Reject list as pending organisation superadmin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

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

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: orgSuperadminUserRecord.id,
        role: "superadmin",
        status: "pending",
      } as unknown as TOrganisationUserPermissionsCreatePayload),
    );

    const list = await orgSuperadminUserPb.collection(organisationsCollectionName).getFullList();
    expect(list.some((row) => row.id === organisationRecord.id)).toBe(false);
  });

  it("UPP-ORG-LIST-MEMBER-02 — Allow list as approved organisation superadmin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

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

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);
    const otherOrganisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const otherOrganisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(otherOrganisationPayload);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: orgSuperadminUserRecord.id,
        role: "superadmin",
        status: "approved",
      } as unknown as TOrganisationUserPermissionsCreatePayload),
    );

    const list = await orgSuperadminUserPb.collection(organisationsCollectionName).getFullList();
    expect(list.some((row) => row.id === organisationRecord.id)).toBe(true);
    expect(list.some((row) => row.id === otherOrganisationRecord.id)).toBe(false);
  });

  it("UPP-ORG-LIST-MEMBER-03 — Reject list as blocked organisation superadmin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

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

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: orgSuperadminUserRecord.id,
        role: "superadmin",
        status: "blocked",
      } as unknown as TOrganisationUserPermissionsCreatePayload),
    );

    const list = await orgSuperadminUserPb.collection(organisationsCollectionName).getFullList();
    expect(list.some((row) => row.id === organisationRecord.id)).toBe(false);
  });

  it("UPP-ORG-LIST-MEMBER-04 — Reject list as pending organisation admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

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

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: orgAdminUserRecord.id,
        role: "admin",
        status: "pending",
      }),
    );

    const list = await orgAdminUserPb.collection(organisationsCollectionName).getFullList();
    expect(list.some((row) => row.id === organisationRecord.id)).toBe(false);
  });

  it("UPP-ORG-LIST-MEMBER-05 — Allow list as approved organisation admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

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

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);
    const otherOrganisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const otherOrganisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(otherOrganisationPayload);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: orgAdminUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const list = await orgAdminUserPb.collection(organisationsCollectionName).getFullList();
    expect(list.some((row) => row.id === organisationRecord.id)).toBe(true);
    expect(list.some((row) => row.id === otherOrganisationRecord.id)).toBe(false);
  });

  it("UPP-ORG-LIST-MEMBER-06 — Reject list as blocked organisation admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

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

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: orgAdminUserRecord.id,
        role: "admin",
        status: "blocked",
      }),
    );

    const list = await orgAdminUserPb.collection(organisationsCollectionName).getFullList();
    expect(list.some((row) => row.id === organisationRecord.id)).toBe(false);
  });

  it("UPP-ORG-LIST-MEMBER-07 — Reject list as pending organisation standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const orgStandardUserPb = createPbConnection();
    const orgStandardUserPayload = userPayloadBuilder.forCreateRandomData();
    const orgStandardUserRecord = await orgStandardUserPb
      .collection(usersCollectionName)
      .create(orgStandardUserPayload);
    await orgStandardUserPb
      .collection(usersCollectionName)
      .authWithPassword(orgStandardUserPayload.email, orgStandardUserPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: orgStandardUserRecord.id,
        role: "standard",
        status: "pending",
      }),
    );

    const list = await orgStandardUserPb.collection(organisationsCollectionName).getFullList();
    expect(list.some((row) => row.id === organisationRecord.id)).toBe(false);
  });

  it("UPP-ORG-LIST-MEMBER-08 — Allow list as approved organisation standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const orgStandardUserPb = createPbConnection();
    const orgStandardUserPayload = userPayloadBuilder.forCreateRandomData();
    const orgStandardUserRecord = await orgStandardUserPb
      .collection(usersCollectionName)
      .create(orgStandardUserPayload);
    await orgStandardUserPb
      .collection(usersCollectionName)
      .authWithPassword(orgStandardUserPayload.email, orgStandardUserPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);
    const otherOrganisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const otherOrganisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(otherOrganisationPayload);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: orgStandardUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await orgStandardUserPb.collection(organisationsCollectionName).getFullList();
    expect(list.some((row) => row.id === organisationRecord.id)).toBe(true);
    expect(list.some((row) => row.id === otherOrganisationRecord.id)).toBe(false);
  });

  it("UPP-ORG-LIST-MEMBER-09 — Reject list as blocked organisation standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const orgStandardUserPb = createPbConnection();
    const orgStandardUserPayload = userPayloadBuilder.forCreateRandomData();
    const orgStandardUserRecord = await orgStandardUserPb
      .collection(usersCollectionName)
      .create(orgStandardUserPayload);
    await orgStandardUserPb
      .collection(usersCollectionName)
      .authWithPassword(orgStandardUserPayload.email, orgStandardUserPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: orgStandardUserRecord.id,
        role: "standard",
        status: "blocked",
      }),
    );

    const list = await orgStandardUserPb.collection(organisationsCollectionName).getFullList();
    expect(list.some((row) => row.id === organisationRecord.id)).toBe(false);
  });
});