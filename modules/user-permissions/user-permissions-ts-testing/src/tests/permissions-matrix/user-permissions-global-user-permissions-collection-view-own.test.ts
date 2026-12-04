/** UPP-GUP-VIEW-OWN-*: viewing own globalUserPermissions row by permission record id. */
import {
  getPbFilePath,
  getPbServeUrl,
  killPbInstance,
  servePb,
  truncatePbCollections,
  upsertPbAdminCredentialsFromCli,
} from "@repo/pokkit-testing";
import { superuserEmail, superuserPassword } from "@repo/add-default-superuser-pb-ts-helpers";
import { globalUserPermissionsCollectionName } from "@repo/pokkit-db-permissions-ts-helpers";
import { superusersCollectionName } from "@repo/pocketbase-ts-helpers";
import fse from "fs-extra";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { PocketBase } from "../../config/pocketbaseConfig";
import { sourceTestBuildDirPath } from "../_testConstants";
import {
  bootstrapProvisioner,
  createActorWithGlobalPermission,
  getGlobalUserPermissionForUser,
} from "./_globalUserPermissionsMatrixActors";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

const testMetadata =
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionViewOwn;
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

  it("UPP-GUP-VIEW-OWN-01 — Allow view as any superadmin user", async () => {
    const superadmin = await bootstrapProvisioner(createPbConnection);
    const ownPermission = await getGlobalUserPermissionForUser(
      superadmin.pb,
      superadmin.userRecord.id,
    );

    const record = await superadmin.pb
      .collection(globalUserPermissionsCollectionName)
      .getOne(ownPermission.id);
    expect(record.userId).toBe(superadmin.userRecord.id);
  });

  it("UPP-GUP-VIEW-OWN-02 — Allow view as pending global admin user", async () => {
    const provisioner = await bootstrapProvisioner(createPbConnection);
    const actor = await createActorWithGlobalPermission(createPbConnection, provisioner, "admin", "pending");

    const record = await actor.pb
      .collection(globalUserPermissionsCollectionName)
      .getOne(actor.permissionRecord.id);
    expect(record.userId).toBe(actor.userRecord.id);
  });

  it("UPP-GUP-VIEW-OWN-03 — Allow view as approved global admin user", async () => {
    const provisioner = await bootstrapProvisioner(createPbConnection);
    const actor = await createActorWithGlobalPermission(createPbConnection, provisioner, "admin", "approved");

    const record = await actor.pb
      .collection(globalUserPermissionsCollectionName)
      .getOne(actor.permissionRecord.id);
    expect(record.userId).toBe(actor.userRecord.id);
  });

  it("UPP-GUP-VIEW-OWN-04 — Allow view as blocked global admin user", async () => {
    const provisioner = await bootstrapProvisioner(createPbConnection);
    const actor = await createActorWithGlobalPermission(createPbConnection, provisioner, "admin", "blocked");

    const record = await actor.pb
      .collection(globalUserPermissionsCollectionName)
      .getOne(actor.permissionRecord.id);
    expect(record.userId).toBe(actor.userRecord.id);
  });

  it("UPP-GUP-VIEW-OWN-05 — Allow view as pending global standard user", async () => {
    const provisioner = await bootstrapProvisioner(createPbConnection);
    const actor = await createActorWithGlobalPermission(
      createPbConnection,
      provisioner,
      "standard",
      "pending",
    );

    const record = await actor.pb
      .collection(globalUserPermissionsCollectionName)
      .getOne(actor.permissionRecord.id);
    expect(record.userId).toBe(actor.userRecord.id);
  });

  it("UPP-GUP-VIEW-OWN-06 — Allow view as approved global standard user", async () => {
    const provisioner = await bootstrapProvisioner(createPbConnection);
    const actor = await createActorWithGlobalPermission(
      createPbConnection,
      provisioner,
      "standard",
      "approved",
    );

    const record = await actor.pb
      .collection(globalUserPermissionsCollectionName)
      .getOne(actor.permissionRecord.id);
    expect(record.userId).toBe(actor.userRecord.id);
  });

  it("UPP-GUP-VIEW-OWN-07 — Allow view as blocked global standard user", async () => {
    const provisioner = await bootstrapProvisioner(createPbConnection);
    const actor = await createActorWithGlobalPermission(
      createPbConnection,
      provisioner,
      "standard",
      "blocked",
    );

    const record = await actor.pb
      .collection(globalUserPermissionsCollectionName)
      .getOne(actor.permissionRecord.id);
    expect(record.userId).toBe(actor.userRecord.id);
  });
});