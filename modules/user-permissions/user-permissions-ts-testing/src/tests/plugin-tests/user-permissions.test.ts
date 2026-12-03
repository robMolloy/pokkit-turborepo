import {
  getPbFilePath,
  getPbServeUrl,
  killPbInstance,
  migrateDownFromCli,
  servePb,
  superusersCollectionName,
  truncatePbCollections,
  upsertPbAdminCredentialsFromCli,
} from "@repo/pokkit-testing";
import { superuserEmail, superuserPassword } from "@repo/add-default-superuser-pb-ts-helpers";
import {
  globalUserPermissionsCollectionName,
  organisationUserPermissionsCollectionName,
  organisationsCollectionName,
} from "@repo/user-permissions-pb-ts-helpers";
import fse from "fs-extra";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { PocketBase } from "../../config/pocketbaseConfig";
import { sourceTestBuildDirPath } from "../_testConstants";
import { testsContext } from "../_testsContext";

const testContext = testsContext.userPermissions;
const testSuiteName = testContext.name;

const pbPortNumber = testContext.portNumber;
const pbDirPath = `./.test-environments/_sandboxes/${testSuiteName}`;
const logFilePath = `./.test-environments/_logs/${testSuiteName}`;
const pbFilePath = getPbFilePath({ pbDirPath });
const pbServeUrl = getPbServeUrl({ pbPortNumber });

const createPbConnection = () => new PocketBase(pbServeUrl);

const backupSuperuserEmail = "newsuperuser@aol.com";
const backupSuperuserPassword = "password";

describe("user-permissions", () => {
  beforeAll(async () => {
    await killPbInstance({ pbPortNumber });

    fse.removeSync(pbDirPath);
    fse.copySync(sourceTestBuildDirPath, pbDirPath);

    await servePb({ pbFilePath, pbPortNumber, logFilePath });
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

  it("is connection healthy", async () => {
    const pb = createPbConnection();
    const isHealthy = await pb.health.check();
    expect(isHealthy.code).toBe(200);
  });

  it("exposes globalUserPermissions, organisationUserPermissions, and organisations collections after migrate up", async () => {
    const pb = createPbConnection();
    await pb.collection(superusersCollectionName).authWithPassword(superuserEmail, superuserPassword);

    const collections = await pb.collections.getFullList();
    expect(collections.some((c) => c.name === globalUserPermissionsCollectionName)).toBe(true);
    expect(collections.some((c) => c.name === organisationUserPermissionsCollectionName)).toBe(true);
    expect(collections.some((c) => c.name === organisationsCollectionName)).toBe(true);
  });

  it("does not expose globalUserPermissions, organisationUserPermissions, and organisations collections after migrate down", async () => {
    await upsertPbAdminCredentialsFromCli({
      pbFilePath,
      superuserEmail: backupSuperuserEmail,
      superuserPassword: backupSuperuserPassword,
    });

    await migrateDownFromCli({ pbFilePath, qty: 1 });
    await migrateDownFromCli({ pbFilePath, qty: 1 });
    await migrateDownFromCli({ pbFilePath, qty: 1 });
    await migrateDownFromCli({ pbFilePath, qty: 1 });

    const pb = createPbConnection();
    await pb
      .collection(superusersCollectionName)
      .authWithPassword(backupSuperuserEmail, backupSuperuserPassword);

    const collections = await pb.collections.getFullList();
    expect(collections.some((c) => c.name === globalUserPermissionsCollectionName)).toBe(false);
    expect(collections.some((c) => c.name === organisationUserPermissionsCollectionName)).toBe(false);
    expect(collections.some((c) => c.name === organisationsCollectionName)).toBe(false);
  });
});