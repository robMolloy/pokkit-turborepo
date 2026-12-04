/** UPP-GUP-DELETE-OTHER-*: deleting another user's globalUserPermissions row. */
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
  grantGlobalUserPermission,
  registerUser,
  seedProvisionerAndOtherPermission,
} from "./_globalUserPermissionsMatrixActors";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

const testMetadata =
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionDelete;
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

  it("UPP-GUP-DELETE-OTHER-01 — Allow delete as any superadmin user", async () => {
    const provisioner = await bootstrapProvisioner(createPbConnection);
    const victim = await registerUser(createPbConnection);
    const victimPermission = await grantGlobalUserPermission(provisioner.pb, {
      userId: victim.userRecord.id,
      role: "standard",
      status: "pending",
    });

    const deleteResp = await provisioner.pb
      .collection(globalUserPermissionsCollectionName)
      .delete(victimPermission.id);
    expect(deleteResp).toBe(true);
  });

  it("UPP-GUP-DELETE-OTHER-02 — Reject delete as pending global admin user", async () => {
    const { provisioner, otherPermission } = await seedProvisionerAndOtherPermission(createPbConnection);
    const actor = await createActorWithGlobalPermission(createPbConnection, provisioner, "admin", "pending");

    await expect(
      actor.pb.collection(globalUserPermissionsCollectionName).delete(otherPermission.id),
    ).rejects.toThrow();
  });

  it("UPP-GUP-DELETE-OTHER-03 — Reject delete as approved global admin user", async () => {
    const { provisioner, otherPermission } = await seedProvisionerAndOtherPermission(createPbConnection);
    const actor = await createActorWithGlobalPermission(createPbConnection, provisioner, "admin", "approved");

    await expect(
      actor.pb.collection(globalUserPermissionsCollectionName).delete(otherPermission.id),
    ).rejects.toThrow();
  });

  it("UPP-GUP-DELETE-OTHER-04 — Reject delete as blocked global admin user", async () => {
    const { provisioner, otherPermission } = await seedProvisionerAndOtherPermission(createPbConnection);
    const actor = await createActorWithGlobalPermission(createPbConnection, provisioner, "admin", "blocked");

    await expect(
      actor.pb.collection(globalUserPermissionsCollectionName).delete(otherPermission.id),
    ).rejects.toThrow();
  });

  it("UPP-GUP-DELETE-OTHER-05 — Reject delete as pending global standard user", async () => {
    const { provisioner, otherPermission } = await seedProvisionerAndOtherPermission(createPbConnection);
    const actor = await createActorWithGlobalPermission(
      createPbConnection,
      provisioner,
      "standard",
      "pending",
    );

    await expect(
      actor.pb.collection(globalUserPermissionsCollectionName).delete(otherPermission.id),
    ).rejects.toThrow();
  });

  it("UPP-GUP-DELETE-OTHER-06 — Reject delete as approved global standard user", async () => {
    const { provisioner, otherPermission } = await seedProvisionerAndOtherPermission(createPbConnection);
    const actor = await createActorWithGlobalPermission(
      createPbConnection,
      provisioner,
      "standard",
      "approved",
    );

    await expect(
      actor.pb.collection(globalUserPermissionsCollectionName).delete(otherPermission.id),
    ).rejects.toThrow();
  });

  it("UPP-GUP-DELETE-OTHER-07 — Reject delete as blocked global standard user", async () => {
    const { provisioner, otherPermission } = await seedProvisionerAndOtherPermission(createPbConnection);
    const actor = await createActorWithGlobalPermission(
      createPbConnection,
      provisioner,
      "standard",
      "blocked",
    );

    await expect(
      actor.pb.collection(globalUserPermissionsCollectionName).delete(otherPermission.id),
    ).rejects.toThrow();
  });
});