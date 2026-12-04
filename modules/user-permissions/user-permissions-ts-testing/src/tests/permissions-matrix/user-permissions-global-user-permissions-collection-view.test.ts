/** UPP-GUP-VIEW-OTHER-*: viewing another user's globalUserPermissions row. */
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
  grantGlobalUserPermission,
  registerUser,
  seedProvisionerAndOtherPermission,
} from "./_globalUserPermissionsMatrixActors";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

const testMetadata =
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionView;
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

  it("UPP-GUP-VIEW-OTHER-01 — Allow view as any superadmin user", async () => {
    const provisioner = await bootstrapProvisioner(createPbConnection);
    const other = await registerUser(createPbConnection);
    const otherPermission = await grantGlobalUserPermission(provisioner.pb, {
      userId: other.userRecord.id,
      role: "standard",
      status: "approved",
    });

    const record = await provisioner.pb
      .collection(globalUserPermissionsCollectionName)
      .getOne(otherPermission.id);
    expect(record.userId).toBe(other.userRecord.id);
  });

  it("UPP-GUP-VIEW-OTHER-02 — Reject view as pending global admin user", async () => {
    const { provisioner, otherPermission } = await seedProvisionerAndOtherPermission(createPbConnection);
    const actor = await createActorWithGlobalPermission(createPbConnection, provisioner, "admin", "pending");

    await expect(
      actor.pb.collection(globalUserPermissionsCollectionName).getOne(otherPermission.id),
    ).rejects.toThrow();

    const ownPermission = await getGlobalUserPermissionForUser(actor.pb, actor.userRecord.id);
    const ownRecord = await actor.pb
      .collection(globalUserPermissionsCollectionName)
      .getOne(ownPermission.id);
    expect(ownRecord.userId).toBe(actor.userRecord.id);
  });

  it("UPP-GUP-VIEW-OTHER-03 — Allow view as approved global admin user", async () => {
    const { provisioner, other, otherPermission } =
      await seedProvisionerAndOtherPermission(createPbConnection);
    const actor = await createActorWithGlobalPermission(createPbConnection, provisioner, "admin", "approved");

    const record = await actor.pb
      .collection(globalUserPermissionsCollectionName)
      .getOne(otherPermission.id);
    expect(record.userId).toBe(other.userRecord.id);
  });

  it("UPP-GUP-VIEW-OTHER-04 — Reject view as blocked global admin user", async () => {
    const { provisioner, otherPermission } = await seedProvisionerAndOtherPermission(createPbConnection);
    const actor = await createActorWithGlobalPermission(createPbConnection, provisioner, "admin", "blocked");

    await expect(
      actor.pb.collection(globalUserPermissionsCollectionName).getOne(otherPermission.id),
    ).rejects.toThrow();

    const ownPermission = await getGlobalUserPermissionForUser(actor.pb, actor.userRecord.id);
    const ownRecord = await actor.pb
      .collection(globalUserPermissionsCollectionName)
      .getOne(ownPermission.id);
    expect(ownRecord.userId).toBe(actor.userRecord.id);
  });

  it("UPP-GUP-VIEW-OTHER-05 — Reject view as pending global standard user", async () => {
    const { provisioner, otherPermission } = await seedProvisionerAndOtherPermission(createPbConnection);
    const actor = await createActorWithGlobalPermission(
      createPbConnection,
      provisioner,
      "standard",
      "pending",
    );

    await expect(
      actor.pb.collection(globalUserPermissionsCollectionName).getOne(otherPermission.id),
    ).rejects.toThrow();

    const ownPermission = await getGlobalUserPermissionForUser(actor.pb, actor.userRecord.id);
    const ownRecord = await actor.pb
      .collection(globalUserPermissionsCollectionName)
      .getOne(ownPermission.id);
    expect(ownRecord.userId).toBe(actor.userRecord.id);
  });

  it("UPP-GUP-VIEW-OTHER-06 — Allow view as approved global standard user", async () => {
    const { provisioner, other, otherPermission } =
      await seedProvisionerAndOtherPermission(createPbConnection);
    const actor = await createActorWithGlobalPermission(
      createPbConnection,
      provisioner,
      "standard",
      "approved",
    );

    const record = await actor.pb
      .collection(globalUserPermissionsCollectionName)
      .getOne(otherPermission.id);
    expect(record.userId).toBe(other.userRecord.id);
  });

  it("UPP-GUP-VIEW-OTHER-07 — Reject view as blocked global standard user", async () => {
    const { provisioner, otherPermission } = await seedProvisionerAndOtherPermission(createPbConnection);
    const actor = await createActorWithGlobalPermission(
      createPbConnection,
      provisioner,
      "standard",
      "blocked",
    );

    await expect(
      actor.pb.collection(globalUserPermissionsCollectionName).getOne(otherPermission.id),
    ).rejects.toThrow();

    const ownPermission = await getGlobalUserPermissionForUser(actor.pb, actor.userRecord.id);
    const ownRecord = await actor.pb
      .collection(globalUserPermissionsCollectionName)
      .getOne(ownPermission.id);
    expect(ownRecord.userId).toBe(actor.userRecord.id);
  });
});