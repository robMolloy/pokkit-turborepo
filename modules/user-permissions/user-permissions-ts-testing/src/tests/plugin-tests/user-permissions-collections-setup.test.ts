import {
  pokkitDbPermissionsCollectionNames,
  globalUserPermissionsCollectionName,
  organisationUserPermissionsCollectionName,
  organisationsCollectionName,
  usersCollectionName,
} from "@repo/pokkit-db-permissions-ts-helpers";
import {
  getPbFilePath,
  getPbServeUrl,
  killPbInstance,
  servePb,
  superusersCollectionName,
  truncatePbCollections,
} from "@repo/pokkit-testing";
import {
  authDefaultSuperuserWithEmailAndPassword,
  superuserEmail,
  superuserPassword,
} from "@repo/user-permissions-pb-ts-helpers";
import fse from "fs-extra";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { PocketBase } from "../../config/pocketbaseConfig";
import { sourceTestBuildDirPath } from "../_testConstants";
import { testsContext } from "../_testsContext";

const testContext = testsContext.collectionsSetup;
const testSuiteName = testContext.name;

const pbPortNumber = testContext.portNumber;
const pbDirPath = `./.test-environments/_sandboxes/${testSuiteName}`;
const logFilePath = `./.test-environments/_logs/${testSuiteName}`;
const pbFilePath = getPbFilePath({ pbDirPath });
const pbServeUrl = getPbServeUrl({ pbPortNumber });

const createPbConnection = () => new PocketBase(pbServeUrl);

const expectCollectionPresent = (
  collections: { name: string }[],
  collectionName: string,
): void => {
  const collection = collections.find((c) => c.name === collectionName);
  expect(collection, `expected collection "${collectionName}" to exist`).toBeTruthy();
};

describe("user-permissions collections setup", () => {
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

  it("allows default superuser to auth with password", async () => {
    const pb = createPbConnection();
    await authDefaultSuperuserWithEmailAndPassword({ pb });
    expect(pb.authStore.isValid).toBe(true);
  });

  it("UP-SETUP-01 — globalUserPermissions collection exists (superuser)", async () => {
    const pb = createPbConnection();
    await authDefaultSuperuserWithEmailAndPassword({ pb });
    const collections = await pb.collections.getFullList();
    expectCollectionPresent(collections, globalUserPermissionsCollectionName);
  });

  it("UP-SETUP-02 — organisations collection exists (superuser)", async () => {
    const pb = createPbConnection();
    await authDefaultSuperuserWithEmailAndPassword({ pb });
    const collections = await pb.collections.getFullList();
    expectCollectionPresent(collections, organisationsCollectionName);
  });

  it("UP-SETUP-03 — organisationUserPermissions collection exists (superuser)", async () => {
    const pb = createPbConnection();
    await authDefaultSuperuserWithEmailAndPassword({ pb });
    const collections = await pb.collections.getFullList();
    expectCollectionPresent(collections, organisationUserPermissionsCollectionName);
  });

  it("UP-SETUP-04 — users collection exists (superuser)", async () => {
    const pb = createPbConnection();
    await authDefaultSuperuserWithEmailAndPassword({ pb });
    const collections = await pb.collections.getFullList();
    expectCollectionPresent(collections, usersCollectionName);
  });

  it("UP-SETUP-05 — all plugin collections exist (superuser)", async () => {
    const pb = createPbConnection();
    await authDefaultSuperuserWithEmailAndPassword({ pb });
    const collections = await pb.collections.getFullList();

    for (const collectionName of pokkitDbPermissionsCollectionNames) {
      expectCollectionPresent(collections, collectionName);
    }
  });
});