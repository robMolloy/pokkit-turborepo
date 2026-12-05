/** UPP-OUP-CREATE-OWN-*: organisation members must not create organisationUserPermissions for their own userId. */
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
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionCreateOwn;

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

  it("UPP-OUP-CREATE-OWN-01 — N/a create as any organisation admin user", async () => {
    const bootstrapSuperadminPb = createPbConnection();
    const bootstrapSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapSuperadminPb.collection(usersCollectionName).create(bootstrapSuperadminPayload);
    await bootstrapSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapSuperadminPayload.email, bootstrapSuperadminPayload.password);

    const organisationRecord = await bootstrapSuperadminPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const orgAdminPb = createPbConnection();
    const orgAdminPayload = userPayloadBuilder.forCreateRandomData();
    const orgAdminRecord = await orgAdminPb.collection(usersCollectionName).create(orgAdminPayload);
    await orgAdminPb
      .collection(usersCollectionName)
      .authWithPassword(orgAdminPayload.email, orgAdminPayload.password);

    await bootstrapSuperadminPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: orgAdminRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    await expect(
      orgAdminPb.collection(organisationUserPermissionsCollectionName).create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: orgAdminRecord.id,
          role: "standard",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-OUP-CREATE-OWN-02 — N/a create as any organisation standard user", async () => {
    const bootstrapSuperadminPb = createPbConnection();
    const bootstrapSuperadminPayload = userPayloadBuilder.forCreateRandomData();
    await bootstrapSuperadminPb.collection(usersCollectionName).create(bootstrapSuperadminPayload);
    await bootstrapSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(bootstrapSuperadminPayload.email, bootstrapSuperadminPayload.password);

    const organisationRecord = await bootstrapSuperadminPb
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

    await bootstrapSuperadminPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        orgId: organisationRecord.id,
        userId: orgStandardRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    await expect(
      orgStandardPb.collection(organisationUserPermissionsCollectionName).create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          orgId: organisationRecord.id,
          userId: orgStandardRecord.id,
          role: "standard",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();
  });
});