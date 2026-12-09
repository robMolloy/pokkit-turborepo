import {
  getPbFilePath,
  getPbServeUrl,
  getPokkitDbSecretsFilePath,
  killPbInstance,
  servePb,
  superusersCollectionName,
  truncatePbCollections,
  upsertPbAdminCredentialsFromCli,
} from "@repo/pokkit-testing";
import fse from "fs-extra";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  readSecretsFromFile,
  pbConfigRuntimeSecretsCollectionName,
} from "../../../../pb-config-runtime-secrets-ts-helpers";
import { PocketBase } from "../../config/pocketbaseConfig";
import { sourceTestBuildDirPath } from "../_testConstants";
import { testsContext } from "../_testsContext";

const testContext = testsContext.pbConfigRuntimeSecretsPlugin;
const testSuiteName = testContext.name;

const pbPortNumber = testContext.portNumber;
const pbDirPath = `./.test-environments/_sandboxes/${testSuiteName}`;
const logFilePath = `./.test-environments/_logs/${testSuiteName}`;
const pbFilePath = getPbFilePath({ pbDirPath });
const pbServeUrl = getPbServeUrl({ pbPortNumber });
const secretsFilePath = getPokkitDbSecretsFilePath({ pbDirPath });

const superuserEmail = "admin@admin.com";
const superuserPassword = "admin@admin.com";

const createPbConnection = () => new PocketBase(pbServeUrl);

describe("pb-config-runtime-secrets", () => {
  beforeAll(async () => {
    await killPbInstance({ pbPortNumber });

    fse.removeSync(pbDirPath);
    fse.copySync(sourceTestBuildDirPath, pbDirPath);
    fse.removeSync(secretsFilePath);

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

  it("creates pb_config/secrets.json on startup when the file is missing", async () => {
    expect(fse.existsSync(secretsFilePath)).toBe(true);
    expect(readSecretsFromFile({ secretsFilePath })).toEqual({});
  });

  it("exposes pb_config_runtime_secrets collection after migrate up", async () => {
    const pb = createPbConnection();
    await pb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const collections = await pb.collections.getFullList();
    expect(collections.some((collection) => collection.name === pbConfigRuntimeSecretsCollectionName)).toBe(
      true,
    );
  });

  it("writes pb_config/secrets.json when a pb_config_runtime_secrets record is created", async () => {
    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const mockSecretRecord = { key: "testKey", value: "testValue" };

    await superuserPb.collection(pbConfigRuntimeSecretsCollectionName).create(mockSecretRecord);

    expect(fse.existsSync(secretsFilePath)).toBe(true);
    expect(readSecretsFromFile({ secretsFilePath })).toEqual({
      [mockSecretRecord.key]: mockSecretRecord.value,
    });
  });

  it("writes pb_config/secrets.json when a pb_config_runtime_secrets record is updated", async () => {
    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const record = await superuserPb.collection(pbConfigRuntimeSecretsCollectionName).create({
      key: "updateKey",
      value: "before",
    });

    await superuserPb.collection(pbConfigRuntimeSecretsCollectionName).update(record.id, {
      value: "after",
    });

    expect(readSecretsFromFile({ secretsFilePath })).toEqual({ updateKey: "after" });
  });

  it("writes pb_config/secrets.json when a pb_config_runtime_secrets record is deleted", async () => {
    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    await superuserPb.collection(pbConfigRuntimeSecretsCollectionName).create({
      key: "stays",
      value: "staysValue",
    });
    const removed = await superuserPb.collection(pbConfigRuntimeSecretsCollectionName).create({
      key: "goes",
      value: "goesValue",
    });

    expect(readSecretsFromFile({ secretsFilePath })).toEqual({
      stays: "staysValue",
      goes: "goesValue",
    });

    await superuserPb.collection(pbConfigRuntimeSecretsCollectionName).delete(removed.id);

    expect(readSecretsFromFile({ secretsFilePath })).toEqual({ stays: "staysValue" });
  });
});

const loadFromFileContext = testsContext.pbConfigRuntimeSecretsLoadFromFile;
const loadFromFileSuiteName = loadFromFileContext.name;
const loadFromFilePbPortNumber = loadFromFileContext.portNumber;
const loadFromFilePbDirPath = `./.test-environments/_sandboxes/${loadFromFileSuiteName}`;
const loadFromFileLogFilePath = `./.test-environments/_logs/${loadFromFileSuiteName}`;
const loadFromFilePbFilePath = getPbFilePath({ pbDirPath: loadFromFilePbDirPath });
const loadFromFilePbServeUrl = getPbServeUrl({ pbPortNumber: loadFromFilePbPortNumber });
const loadFromFileSecretsFilePath = getPokkitDbSecretsFilePath({ pbDirPath: loadFromFilePbDirPath });

describe("pb-config-runtime-secrets load from secrets file on serve", () => {
  beforeAll(async () => {
    await killPbInstance({ pbPortNumber: loadFromFilePbPortNumber });

    fse.removeSync(loadFromFilePbDirPath);
    fse.copySync(sourceTestBuildDirPath, loadFromFilePbDirPath);
    fse.ensureDirSync(`${loadFromFilePbDirPath}/pb_config`);
    fse.writeJsonSync(loadFromFileSecretsFilePath, {
      fileOnlyKey: "fromSecretsFile",
    });

    await servePb({
      pbFilePath: loadFromFilePbFilePath,
      pbPortNumber: loadFromFilePbPortNumber,
      logFilePath: loadFromFileLogFilePath,
    });
    await upsertPbAdminCredentialsFromCli({
      pbFilePath: loadFromFilePbFilePath,
      superuserEmail,
      superuserPassword,
    });
  });

  afterAll(async () => {
    killPbInstance({ pbPortNumber: loadFromFilePbPortNumber });
    await fse.remove(loadFromFilePbDirPath);
  });

  it("imports pb_config/secrets.json into pb_config_runtime_secrets on startup", async () => {
    const superuserPb = new PocketBase(loadFromFilePbServeUrl);
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const secrets = await superuserPb.collection(pbConfigRuntimeSecretsCollectionName).getFullList();
    expect(secrets).toEqual([
      expect.objectContaining({ key: "fileOnlyKey", value: "fromSecretsFile" }),
    ]);
  });
});
