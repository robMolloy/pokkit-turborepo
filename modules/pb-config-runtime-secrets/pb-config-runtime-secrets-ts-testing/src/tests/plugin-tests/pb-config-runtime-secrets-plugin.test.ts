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
import { safeJsonParse } from "@repo/pokkit-utils";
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

  it("creates pb_config/secrets.json on startup when the file does not exist", async () => {
    expect(fse.existsSync(secretsFilePath)).toBe(true);

    const secretsFileContent = fse.readFileSync(secretsFilePath, "utf8");
    const parsedSecrets = safeJsonParse(secretsFileContent);
    expect(parsedSecrets.success).toBe(true);
    expect(parsedSecrets.data).toEqual({});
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

describe("pb-config-runtime-secrets — existing secrets file on startup", () => {
  const fileTestContext = testsContext.pbConfigRuntimeSecretsPluginSecretsFileOnDisk;
  const filePbPortNumber = fileTestContext.portNumber;
  const fileTestSuiteName = fileTestContext.name;
  const filePbDirPath = `./.test-environments/_sandboxes/${fileTestSuiteName}`;
  const fileLogFilePath = `./.test-environments/_logs/${fileTestSuiteName}`;
  const filePbFilePath = getPbFilePath({ pbDirPath: filePbDirPath });
  const filePbServeUrl = getPbServeUrl({ pbPortNumber: filePbPortNumber });
  const fileSecretsFilePath = getPokkitDbSecretsFilePath({ pbDirPath: filePbDirPath });
  const fileSecrets = { fromFileKey: "fromFileValue", anotherKey: "anotherValue" };
  const createFileTestPbConnection = () => new PocketBase(filePbServeUrl);

  beforeAll(async () => {
    await killPbInstance({ pbPortNumber: filePbPortNumber });

    fse.removeSync(filePbDirPath);
    fse.copySync(sourceTestBuildDirPath, filePbDirPath);
    fse.removeSync(fileSecretsFilePath);
    fse.ensureDirSync(`${filePbDirPath}/pb_config`);
    fse.writeFileSync(fileSecretsFilePath, JSON.stringify(fileSecrets, null, 2));

    await servePb({
      pbFilePath: filePbFilePath,
      pbPortNumber: filePbPortNumber,
      logFilePath: fileLogFilePath,
    });
    await upsertPbAdminCredentialsFromCli({
      pbFilePath: filePbFilePath,
      superuserEmail,
      superuserPassword,
    });
  });

  afterAll(async () => {
    killPbInstance({ pbPortNumber: filePbPortNumber });
    await fse.remove(filePbDirPath);
  });

  it("loads secrets from pb_config/secrets.json into the collection on startup", async () => {
    const superuserPb = createFileTestPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const records = await superuserPb.collection(pbConfigRuntimeSecretsCollectionName).getFullList();
    const indexedSecrets = Object.fromEntries(records.map((record) => [record.key, record.value]));
    expect(indexedSecrets).toEqual(fileSecrets);
  });
});
