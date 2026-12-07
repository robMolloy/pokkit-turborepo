import {
  getPbFilePath,
  getPbServeUrl,
  killPbInstance,
  servePb,
  superusersCollectionName,
  truncatePbCollections,
  upsertPbAdminCredentialsFromCli,
} from "@repo/pokkit-testing";
import fse from "fs-extra";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { PocketBase } from "../../config/pocketbaseConfig";
import { usersCollectionName, userPayloadBuilder } from "@repo/deprecated-pokkit-db-permissions-ts-helpers";
import { sourceTestBuildDirPath, superuserEmail, superuserPassword } from "../_constants";
import { pokkitDbPermissionsTestsMetadata } from "./_pokkitDbConfigSyncTestsMetadata";
import { globalUserPermissionsCollectionName } from "@repo/deprecated-pokkit-db-permissions-ts-helpers";

const testMetadata =
  pokkitDbPermissionsTestsMetadata.pokkitDbPermissionsGlobalUserPermissionsCollectionSetup;
const testSuiteName = testMetadata.name;

const pbPortNumber = testMetadata.portNumber;
const pbDirPath = `_sandboxes/${testSuiteName}`;
const pbFilePath = getPbFilePath({ pbDirPath });
const pbServeUrl = getPbServeUrl({ pbPortNumber });
const logFilePath = `_logs/${testSuiteName}`;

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
    fse.removeSync(pbDirPath);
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

  it("PDBP-GUP-SETUP-01 — Verify collection presence and validity is setup correctly", async () => {
    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const collections = await superuserPb.collections.getFullList();
    const globalUserPermissionsCollection = collections.find(
      (c) => c.name === globalUserPermissionsCollectionName,
    );

    expect(globalUserPermissionsCollection).toBeTruthy();
  });

  it("PDBP-GUP-SETUP-02 — First user created is a global superadmin", async () => {
    const superadminPb = createPbConnection();
    const userPayload = userPayloadBuilder.forCreateRandomData();
    await superadminPb.collection(usersCollectionName).create(userPayload);
    await superadminPb
      .collection(usersCollectionName)
      .authWithPassword(userPayload.email, userPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const globalUserPermissionsCollection = superuserPb.collection(
      globalUserPermissionsCollectionName,
    );

    const globalUserPermissionsRecords = await globalUserPermissionsCollection.getFullList();
    expect(globalUserPermissionsRecords.length).toBe(1);

    const globalUserPermissionsRecord = globalUserPermissionsRecords[0];
    expect(globalUserPermissionsRecord).toMatchObject({ status: "approved", role: "superadmin" });
  });
});
