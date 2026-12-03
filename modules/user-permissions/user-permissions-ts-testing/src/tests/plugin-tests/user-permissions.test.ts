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

const userPermissionsCollectionNames = [
  globalUserPermissionsCollectionName,
  organisationUserPermissionsCollectionName,
  organisationsCollectionName,
] as const;

/** add-default-superuser `main.go`, then the three user-permissions-pb-plugin migrations (newest first). */
const userPermissionsCollectionsMigrateDownCount = 4;

const authAsDefaultSuperuser = async (pb: InstanceType<typeof PocketBase>) => {
  await pb.collection(superusersCollectionName).authWithPassword(superuserEmail, superuserPassword);
};

const permissionCollectionsArePresent = async (
  pb: InstanceType<typeof PocketBase>,
  present: boolean,
  superuser: { email: string; password: string } = {
    email: superuserEmail,
    password: superuserPassword,
  },
) => {
  await pb.collection(superusersCollectionName).authWithPassword(superuser.email, superuser.password);
  const collections = await pb.collections.getFullList();
  for (const collectionName of userPermissionsCollectionNames) {
    expect(collections.some((c) => c.name === collectionName)).toBe(present);
  }
  pb.authStore.clear();
};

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
    await permissionCollectionsArePresent(pb, true);
  });

  it("removes permission collections once user-permissions migrations are reverted", async () => {
    const defaultSuperuserPb = createPbConnection();
    await authAsDefaultSuperuser(defaultSuperuserPb);
    await defaultSuperuserPb.collection(superusersCollectionName).create({
      email: backupSuperuser.email,
      password: backupSuperuser.password,
      passwordConfirm: backupSuperuser.password,
    });

    await migrateDownFromCli({
      pbFilePath,
      qty: userPermissionsCollectionsMigrateDownCount,
    });

    const pb = createPbConnection();
    await permissionCollectionsArePresent(pb, false, backupSuperuser);

    await pb
      .collection(superusersCollectionName)
      .authWithPassword(backupSuperuser.email, backupSuperuser.password);
    expect(pb.authStore.isValid).toBe(true);
  });
});