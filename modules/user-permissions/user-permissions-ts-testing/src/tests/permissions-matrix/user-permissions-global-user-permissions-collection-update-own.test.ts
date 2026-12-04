/** UPP-GUP-UPDATE-OWN-*: every role/status must be rejected when updating own globalUserPermissions row. */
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
} from "@repo/pokkit-db-permissions-ts-helpers";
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
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionUpdateOwn;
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

  it("UPP-GUP-UPDATE-OWN-01 — Reject update as any superadmin user", async () => {
    const superadmin = await bootstrapProvisioner(createPbConnection);
    const ownPermission = await getGlobalUserPermissionForUser(
      superadmin.pb,
      superadmin.userRecord.id,
    );

    await expect(
      superadmin.pb.collection(globalUserPermissionsCollectionName).update(
        ownPermission.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: superadmin.userRecord.id,
          role: "standard",
          status: "pending",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-UPDATE-OWN-02 — Reject update as pending global admin user", async () => {
    const provisioner = await bootstrapProvisioner(createPbConnection);
    const actor = await createActorWithGlobalPermission(createPbConnection, provisioner, "admin", "pending");

    await expect(
      actor.pb.collection(globalUserPermissionsCollectionName).update(
        actor.permissionRecord.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: actor.userRecord.id,
          role: "admin",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-UPDATE-OWN-03 — Reject update as approved global admin user", async () => {
    const provisioner = await bootstrapProvisioner(createPbConnection);
    const actor = await createActorWithGlobalPermission(createPbConnection, provisioner, "admin", "approved");

    await expect(
      actor.pb.collection(globalUserPermissionsCollectionName).update(
        actor.permissionRecord.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: actor.userRecord.id,
          role: "admin",
          status: "pending",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-UPDATE-OWN-04 — Reject update as blocked global admin user", async () => {
    const provisioner = await bootstrapProvisioner(createPbConnection);
    const actor = await createActorWithGlobalPermission(createPbConnection, provisioner, "admin", "blocked");

    await expect(
      actor.pb.collection(globalUserPermissionsCollectionName).update(
        actor.permissionRecord.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: actor.userRecord.id,
          role: "admin",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-UPDATE-OWN-05 — Reject update as pending global standard user", async () => {
    const provisioner = await bootstrapProvisioner(createPbConnection);
    const actor = await createActorWithGlobalPermission(
      createPbConnection,
      provisioner,
      "standard",
      "pending",
    );

    await expect(
      actor.pb.collection(globalUserPermissionsCollectionName).update(
        actor.permissionRecord.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: actor.userRecord.id,
          role: "standard",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-UPDATE-OWN-06 — Reject update as approved global standard user", async () => {
    const provisioner = await bootstrapProvisioner(createPbConnection);
    const actor = await createActorWithGlobalPermission(
      createPbConnection,
      provisioner,
      "standard",
      "approved",
    );

    await expect(
      actor.pb.collection(globalUserPermissionsCollectionName).update(
        actor.permissionRecord.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: actor.userRecord.id,
          role: "standard",
          status: "pending",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-UPDATE-OWN-07 — Reject update as blocked global standard user", async () => {
    const provisioner = await bootstrapProvisioner(createPbConnection);
    const actor = await createActorWithGlobalPermission(
      createPbConnection,
      provisioner,
      "standard",
      "blocked",
    );

    await expect(
      actor.pb.collection(globalUserPermissionsCollectionName).update(
        actor.permissionRecord.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: actor.userRecord.id,
          role: "standard",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();
  });
});