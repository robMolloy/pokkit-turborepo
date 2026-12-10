import {
  getPbFilePath,
  getPbServeUrl,
  killPbInstance,
  migrateDownFromCli,
  servePb,
  truncatePbCollections,
  upsertPbAdminCredentialsFromCli,
} from "@repo/pokkit-testing";
import { superuserEmail, superuserPassword } from "@repo/add-default-superuser-pb-ts-helpers";
import { superusersCollectionName, PocketBase } from "@repo/pocketbase-ts-helpers";
import { globalUserPermissionsCollectionName } from "@repo/user-permissions-global-pb-ts-helpers";
import fse from "fs-extra";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { sourceTestBuildDirPath } from "../_testConstants";
import { testsContext } from "../_testsContext";

const testContext = testsContext.userPermissionsGlobal;
const testSuiteName = testContext.name;

const pbPortNumber = testContext.portNumber;
const pbDirPath = `./.test-environments/_sandboxes/${testSuiteName}`;
const logFilePath = `./.test-environments/_logs/${testSuiteName}`;
const pbFilePath = getPbFilePath({ pbDirPath });
const pbServeUrl = getPbServeUrl({ pbPortNumber });

const createPbConnection = () => new PocketBase(pbServeUrl);

const migrateDownHelperSuperuser = {
  email: "migrate-down-helper@example.com",
  password: "migrate-down-helper@example.com",
};

describe("user-permissions-global", () => {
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

  it("is connection healthy", async () => {
    const pb = createPbConnection();
    const isHealthy = await pb.health.check();
    expect(isHealthy.code).toBe(200);
  });

  it("exposes globalUserPermissions collection after migrate up", async () => {
    const pb = createPbConnection();
    await pb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const collections = await pb.collections.getFullList();
    expect(collections.some((c) => c.name === globalUserPermissionsCollectionName)).toBe(true);
  });

  it("does not expose globalUserPermissions collection after migrate down", async () => {
    const pb = createPbConnection();
    await pb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await pb.collection(superusersCollectionName).create({
      email: migrateDownHelperSuperuser.email,
      password: migrateDownHelperSuperuser.password,
      passwordConfirm: migrateDownHelperSuperuser.password,
    });

    await migrateDownFromCli({ pbFilePath, qty: 3 });

    const pbAfterMigrateDown = createPbConnection();
    await pbAfterMigrateDown
      .collection(superusersCollectionName)
      .authWithPassword(migrateDownHelperSuperuser.email, migrateDownHelperSuperuser.password);

    const collections = await pbAfterMigrateDown.collections.getFullList();
    expect(collections.some((c) => c.name === globalUserPermissionsCollectionName)).toBe(false);
  });
});
