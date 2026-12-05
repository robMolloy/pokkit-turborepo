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
import { testsContext } from "../_testsContext";

const testContext = testsContext.userPermissionsOrgSuperadminRole;
const testSuiteName = testContext.name;

const pbPortNumber = testContext.portNumber;
const pbDirPath = `./.test-environments/_sandboxes/${testSuiteName}`;
const logFilePath = `./.test-environments/_logs/${testSuiteName}`;
const pbFilePath = getPbFilePath({ pbDirPath });
const pbServeUrl = getPbServeUrl({ pbPortNumber });

const createPbConnection = () => new PocketBase(pbServeUrl);

describe("organisation superadmin role", () => {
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
  });

  beforeEach(async () => {
    await truncatePbCollections({
      pbPortNumber,
      superuserEmail,
      superuserPassword,
      ignoreCollections: [superusersCollectionName],
    });
  });

  it("global superadmin can assign organisation superadmin", async () => {
    const globalSuperadminPb = createPbConnection();
    const globalSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await globalSuperadminPb.collection(usersCollectionName).create(globalSuperadminPayload);
    await globalSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(globalSuperadminPayload.email, globalSuperadminPayload.password);

    const memberPb = createPbConnection();
    const memberPayload = userPayloadBuilder.forCreateRandomData();
    const memberRecord = await memberPb.collection(usersCollectionName).create(memberPayload);

    const organisationRecord = await globalSuperadminPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const membership = await globalSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: memberRecord.id,
          role: "superadmin",
          status: "approved",
        }),
      );

    expect(membership.role).toBe("superadmin");
  });

  it("organisation admin cannot assign organisation superadmin", async () => {
    const globalSuperadminPb = createPbConnection();
    const globalSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await globalSuperadminPb.collection(usersCollectionName).create(globalSuperadminPayload);
    await globalSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(globalSuperadminPayload.email, globalSuperadminPayload.password);

    const orgAdminPb = createPbConnection();
    const orgAdminPayload = userPayloadBuilder.forCreateRandomData();
    const orgAdminRecord = await orgAdminPb.collection(usersCollectionName).create(orgAdminPayload);

    const targetPb = createPbConnection();
    const targetPayload = userPayloadBuilder.forCreateRandomData();
    const targetRecord = await targetPb.collection(usersCollectionName).create(targetPayload);

    const organisationRecord = await globalSuperadminPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    await globalSuperadminPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: orgAdminRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    await orgAdminPb
      .collection(usersCollectionName)
      .authWithPassword(orgAdminPayload.email, orgAdminPayload.password);

    try {
      await orgAdminPb.collection(organisationUserPermissionsCollectionName).create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetRecord.id,
          role: "superadmin",
          status: "approved",
        }),
      );
      expect.fail("org admin should not assign organisation superadmin");
    } catch (error: unknown) {
      const status = (error as { status?: number }).status;
      expect([400, 403]).toContain(status);
    }
  });

  it("organisation superadmin can promote another member to organisation superadmin", async () => {
    const globalSuperadminPb = createPbConnection();
    const globalSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await globalSuperadminPb.collection(usersCollectionName).create(globalSuperadminPayload);
    await globalSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(globalSuperadminPayload.email, globalSuperadminPayload.password);

    const orgSuperadminPb = createPbConnection();
    const orgSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    const orgSuperadminRecord = await orgSuperadminPb
      .collection(usersCollectionName)
      .create(orgSuperadminPayload);

    const targetPb = createPbConnection();
    const targetPayload = userPayloadBuilder.forCreateRandomData();
    const targetRecord = await targetPb.collection(usersCollectionName).create(targetPayload);

    const organisationRecord = await globalSuperadminPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    await globalSuperadminPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: orgSuperadminRecord.id,
        role: "superadmin",
        status: "approved",
      }),
    );

    await orgSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(orgSuperadminPayload.email, orgSuperadminPayload.password);

    const secondSuperadminMembership = await orgSuperadminPb
      .collection(organisationUserPermissionsCollectionName)
      .create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: targetRecord.id,
          role: "superadmin",
          status: "approved",
        }),
      );

    expect(secondSuperadminMembership.role).toBe("superadmin");
  });
});