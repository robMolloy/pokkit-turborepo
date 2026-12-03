import {
  getPbFilePath,
  getPbServeUrl,
  killPbInstance,
  migrateDownFromCli,
  servePb,
  superusersCollectionName,
  truncatePbCollections,
} from "@repo/pokkit-testing";
import { superuserEmail, superuserPassword } from "@repo/add-default-superuser-pb-ts-helpers";
import {
  globalUserPermissionsCollectionName,
  organisationUserPermissionsCollectionName,
  organisationsCollectionName,
} from "@repo/user-permissions-pb-ts-helpers";
import { execFileSync } from "node:child_process";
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
const pbDataDbPath = `${pbDirPath}/pb_data/data.db`;
const pbServeUrl = getPbServeUrl({ pbPortNumber });

const userPermissionsCollectionNames = [
  globalUserPermissionsCollectionName,
  organisationUserPermissionsCollectionName,
  organisationsCollectionName,
] as const;

const listUserPermissionsCollectionsInPbData = () => {
  const namesList = userPermissionsCollectionNames.map((name) => `'${name}'`).join(", ");
  const output = execFileSync("sqlite3", [
    pbDataDbPath,
    `SELECT name FROM _collections WHERE name IN (${namesList})`,
  ]).toString();
  return output
    .trim()
    .split("\n")
    .filter((name) => name.length > 0);
};

const createPbConnection = () => new PocketBase(pbServeUrl);

const superuser2Data = { email: "newsuperuser@aol.com", password: "password" };

const addDefaultSuperuserMigrationCount = 1;
const userPermissionsMigrationCount = 3;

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
    const defaultSuperuserPb = createPbConnection();

    await defaultSuperuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    await defaultSuperuserPb.collection(superusersCollectionName).create({
      email: superuser2Data.email,
      password: superuser2Data.password,
      passwordConfirm: superuser2Data.password,
    });

    await killPbInstance({ pbPortNumber });

    const migrationRevertCount = addDefaultSuperuserMigrationCount + userPermissionsMigrationCount;
    const migratedDown = await migrateDownFromCli({ pbFilePath, qty: migrationRevertCount });
    expect(migratedDown).toBe(true);

    expect(listUserPermissionsCollectionsInPbData()).toEqual([]);

    await servePb({ pbFilePath, pbPortNumber, logFilePath });
  });
});