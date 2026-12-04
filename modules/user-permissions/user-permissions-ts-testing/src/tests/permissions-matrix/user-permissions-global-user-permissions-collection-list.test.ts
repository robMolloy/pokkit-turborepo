/** UPP-GUP-LIST-OTHER-*: listing globalUserPermissions across users. */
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
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionList;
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

  it("UPP-GUP-LIST-OTHER-01 — Allow list as any superadmin user", async () => {
    const provisioner = await bootstrapProvisioner(createPbConnection);
    const other = await registerUser(createPbConnection);
    await grantGlobalUserPermission(provisioner.pb, {
      userId: other.userRecord.id,
      role: "standard",
      status: "approved",
    });

    const list = await provisioner.pb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.length).toBeGreaterThanOrEqual(2);
    expect(list.some((record) => record.userId === other.userRecord.id)).toBe(true);
  });

  it("UPP-GUP-LIST-OTHER-02 — Reject list as pending global admin user", async () => {
    const { provisioner } = await seedProvisionerAndOtherPermission(createPbConnection);
    const actor = await createActorWithGlobalPermission(createPbConnection, provisioner, "admin", "pending");

    const list = await actor.pb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.length).toBe(1);
    expect(list[0]!.userId).toBe(actor.userRecord.id);
  });

  it("UPP-GUP-LIST-OTHER-03 — Allow list as approved global admin user", async () => {
    const { provisioner } = await seedProvisionerAndOtherPermission(createPbConnection);
    const actor = await createActorWithGlobalPermission(createPbConnection, provisioner, "admin", "approved");

    const list = await actor.pb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.length).toBeGreaterThanOrEqual(2);
  });

  it("UPP-GUP-LIST-OTHER-04 — Reject list as blocked global admin user", async () => {
    const { provisioner } = await seedProvisionerAndOtherPermission(createPbConnection);
    const actor = await createActorWithGlobalPermission(createPbConnection, provisioner, "admin", "blocked");

    const list = await actor.pb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.length).toBe(1);
    expect(list[0]!.userId).toBe(actor.userRecord.id);
  });

  it("UPP-GUP-LIST-OTHER-05 — Reject list as pending global standard user", async () => {
    const { provisioner } = await seedProvisionerAndOtherPermission(createPbConnection);
    const actor = await createActorWithGlobalPermission(
      createPbConnection,
      provisioner,
      "standard",
      "pending",
    );

    const list = await actor.pb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.length).toBe(1);
    expect(list[0]!.userId).toBe(actor.userRecord.id);
  });

  it("UPP-GUP-LIST-OTHER-06 — Allow list as approved global standard user", async () => {
    const { provisioner } = await seedProvisionerAndOtherPermission(createPbConnection);
    const actor = await createActorWithGlobalPermission(
      createPbConnection,
      provisioner,
      "standard",
      "approved",
    );

    const list = await actor.pb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.length).toBeGreaterThanOrEqual(2);
  });

  it("UPP-GUP-LIST-OTHER-07 — Reject list as blocked global standard user", async () => {
    const { provisioner } = await seedProvisionerAndOtherPermission(createPbConnection);
    const actor = await createActorWithGlobalPermission(
      createPbConnection,
      provisioner,
      "standard",
      "blocked",
    );

    const list = await actor.pb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.length).toBe(1);
    expect(list[0]!.userId).toBe(actor.userRecord.id);
  });
});