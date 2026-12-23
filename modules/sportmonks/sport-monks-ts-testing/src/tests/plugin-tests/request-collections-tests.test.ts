import {
  getPbFilePath,
  getPbServeUrl,
  killPbInstance,
  servePb,
  superusersCollectionName,
  truncatePbCollections,
  upsertPbAdminCredentialsFromCli,
} from "@repo/pokkit-testing";
import { userPayloadBuilder, usersCollectionName } from "@repo/pocketbase-ts-helpers";
import { superuserEmail, superuserPassword } from "@repo/sport-monks-ts-helpers";
import fse from "fs-extra";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { PocketBase } from "../../config/pocketbaseConfig";
import { sourceTestBuildDirPath } from "../_testConstants";
import { testsContext } from "../_testsContext";

const testContext = testsContext.requestCollectionsTests;
const testSuiteName = testContext.name;

const pbPortNumber = testContext.portNumber;
const pbDirPath = `./.test-environments/_sandboxes/${testSuiteName}`;
const logFilePath = `./.test-environments/_logs/${testSuiteName}`;
const pbFilePath = getPbFilePath({ pbDirPath });
const pbServeUrl = getPbServeUrl({ pbPortNumber });

const createPbConnection = () => new PocketBase(pbServeUrl);

describe("request-collections-tests", () => {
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

  it("API health check returns 200", async () => {
    const pb = createPbConnection();
    const health = await pb.health.check();
    expect(health.code).toBe(200);
  });

  it("creates a connection, registers a user, and logs in", async () => {
    const pb = createPbConnection();

    const userPayload = userPayloadBuilder.forCreateRandomData();
    const userRecord = await pb.collection(usersCollectionName).create(userPayload);

    await pb
      .collection(usersCollectionName)
      .authWithPassword(userPayload.email, userPayload.password);

    expect(pb.authStore.isValid).toBe(true);
    expect(pb.authStore.record?.id).toBe(userRecord.id);
    expect(pb.authStore.record?.email).toBe(userPayload.email);
  });
});