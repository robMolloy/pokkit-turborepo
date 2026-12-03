import {
  getPbFilePath,
  getPbServeUrl,
  killPbInstance,
  migrateDownFromCli,
  servePb,
  superusersCollectionName,
  truncatePbCollections,
} from "@repo/pokkit-testing";
import {
  globalUserPermissionsCollectionName,
  organisationUserPermissionsCollectionName,
  organisationsCollectionName,
  superuserEmail,
  superuserPassword,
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

const backupSuperuser = { email: "newsuperuser@aol.com", password: "password" };

/** add-default-superuser main.go, then globalUserPermissions, organisationUserPermissions, organisations. */
const permissionCollectionsMigrationRevertCount = 4;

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

    pb.authStore.clear();
  });

  it("removes permission collections once user-permissions migrations are reverted", async () => {
    const defaultSuperuserPb = createPbConnection();
    await defaultSuperuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await defaultSuperuserPb.collection(superusersCollectionName).create({
      email: backupSuperuser.email,
      password: backupSuperuser.password,
      passwordConfirm: backupSuperuser.password,
    });

    for (let i = 0; i < permissionCollectionsMigrationRevertCount; i++) {
      await migrateDownFromCli({ pbFilePath, qty: 1 });
    }

    const pb = createPbConnection();
    await pb
      .collection(superusersCollectionName)
      .authWithPassword(backupSuperuser.email, backupSuperuser.password);

    const collections = await pb.collections.getFullList();
    expect(collections.some((c) => c.name === globalUserPermissionsCollectionName)).toBe(false);
    expect(collections.some((c) => c.name === organisationUserPermissionsCollectionName)).toBe(false);
    expect(collections.some((c) => c.name === organisationsCollectionName)).toBe(false);

    expect(pb.authStore.isValid).toBe(true);
    pb.authStore.clear();
  });
});