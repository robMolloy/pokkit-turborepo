/** UPP-GUP-LIST-OWN-*: listing globalUserPermissions must include the actor's own row. */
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
  type UserSession,
} from "./_globalUserPermissionsMatrixActors";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

const testMetadata =
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionListOwn;
const testSuiteName = testMetadata.name;
const pbPortNumber = testMetadata.portNumber;
const pbDirPath = `./.test-environments/_sandboxes/${testSuiteName}`;
const logFilePath = `./.test-environments/_logs/${testSuiteName}`;
const pbFilePath = getPbFilePath({ pbDirPath });
const pbServeUrl = getPbServeUrl({ pbPortNumber });

const createPbConnection = () => new PocketBase(pbServeUrl);

async function expectListIncludesOwnRow(actor: UserSession) {
  const list = await actor.pb.collection(globalUserPermissionsCollectionName).getFullList();
  expect(list.length).toBeGreaterThanOrEqual(1);
  expect(list.some((record) => record.userId === actor.userRecord.id)).toBe(true);
}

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

  it("UPP-GUP-LIST-OWN-01 — Allow list as any superadmin user", async () => {
    const superadmin = await bootstrapProvisioner(createPbConnection);
    await expectListIncludesOwnRow(superadmin);
  });

  it("UPP-GUP-LIST-OWN-02 — Allow list as pending global admin user", async () => {
    const provisioner = await bootstrapProvisioner(createPbConnection);
    const actor = await createActorWithGlobalPermission(createPbConnection, provisioner, "admin", "pending");
    await expectListIncludesOwnRow(actor);
  });

  it("UPP-GUP-LIST-OWN-03 — Allow list as approved global admin user", async () => {
    const provisioner = await bootstrapProvisioner(createPbConnection);
    const actor = await createActorWithGlobalPermission(createPbConnection, provisioner, "admin", "approved");
    await expectListIncludesOwnRow(actor);
  });

  it("UPP-GUP-LIST-OWN-04 — Allow list as blocked global admin user", async () => {
    const provisioner = await bootstrapProvisioner(createPbConnection);
    const actor = await createActorWithGlobalPermission(createPbConnection, provisioner, "admin", "blocked");
    await expectListIncludesOwnRow(actor);
  });

  it("UPP-GUP-LIST-OWN-05 — Allow list as pending global standard user", async () => {
    const provisioner = await bootstrapProvisioner(createPbConnection);
    const actor = await createActorWithGlobalPermission(
      createPbConnection,
      provisioner,
      "standard",
      "pending",
    );
    await expectListIncludesOwnRow(actor);
  });

  it("UPP-GUP-LIST-OWN-06 — Allow list as approved global standard user", async () => {
    const provisioner = await bootstrapProvisioner(createPbConnection);
    const actor = await createActorWithGlobalPermission(
      createPbConnection,
      provisioner,
      "standard",
      "approved",
    );
    await expectListIncludesOwnRow(actor);
  });

  it("UPP-GUP-LIST-OWN-07 — Allow list as blocked global standard user", async () => {
    const provisioner = await bootstrapProvisioner(createPbConnection);
    const actor = await createActorWithGlobalPermission(
      createPbConnection,
      provisioner,
      "standard",
      "blocked",
    );
    await expectListIncludesOwnRow(actor);
  });
});