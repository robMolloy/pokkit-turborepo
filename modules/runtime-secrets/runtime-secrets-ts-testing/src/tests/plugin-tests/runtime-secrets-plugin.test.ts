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
  authDefaultSuperuserWithEmailAndPassword,
  runtimeSecretsCollectionName,
  superuserEmail,
  superuserPassword,
} from "../../../../runtime-secrets-ts-helpers";
import { PocketBase } from "../../config/pocketbaseConfig";
import { sourceTestBuildDirPath } from "../_testConstants";
import { testsContext } from "../_testsContext";

const testContext = testsContext.runtimeSecretsPlugin;
const testSuiteName = testContext.name;

const pbPortNumber = testContext.portNumber;
const pbDirPath = `./.test-environments/_sandboxes/${testSuiteName}`;
const logFilePath = `./.test-environments/_logs/${testSuiteName}`;
const pbFilePath = getPbFilePath({ pbDirPath });
const pbServeUrl = getPbServeUrl({ pbPortNumber });
const secretsFilePath = getPokkitDbSecretsFilePath({ pbDirPath });

const createPbConnection = () => new PocketBase(pbServeUrl);

const readSecretsFromFile = () => {
  const parsed = safeJsonParse(fse.readFileSync(secretsFilePath, "utf8"));
  expect(parsed.success).toBe(true);
  if (!parsed.success) {
    throw new Error("secrets file is not valid JSON");
  }
  return parsed.data as Record<string, string>;
};

describe("runtime-secrets", () => {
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

  it("exposes runtime_secrets collection after migrate up", async () => {
    const pb = createPbConnection();
    await authDefaultSuperuserWithEmailAndPassword({ pb });

    const collections = await pb.collections.getFullList();
    expect(collections.some((collection) => collection.name === runtimeSecretsCollectionName)).toBe(
      true,
    );
  });

  it("writes pb_config/secrets.json after serve", () => {
    expect(fse.existsSync(secretsFilePath)).toBe(true);
    expect(readSecretsFromFile()).toEqual({});
  });

  it("writes pb_config/secrets.json when a runtime_secrets record is created", async () => {
    const superuserPb = createPbConnection();
    await authDefaultSuperuserWithEmailAndPassword({ pb: superuserPb });

    const mockSecretRecord = { key: "testKey", value: "testValue" };

    await superuserPb.collection(runtimeSecretsCollectionName).create(mockSecretRecord);

    expect(fse.existsSync(secretsFilePath)).toBe(true);
    expect(readSecretsFromFile()).toEqual({ [mockSecretRecord.key]: mockSecretRecord.value });
  });

  it("writes pb_config/secrets.json when a runtime_secrets record is updated", async () => {
    const superuserPb = createPbConnection();
    await authDefaultSuperuserWithEmailAndPassword({ pb: superuserPb });

    const record = await superuserPb.collection(runtimeSecretsCollectionName).create({
      key: "updateKey",
      value: "before",
    });

    await superuserPb.collection(runtimeSecretsCollectionName).update(record.id, {
      value: "after",
    });

    expect(readSecretsFromFile()).toEqual({ updateKey: "after" });
  });

  it("writes pb_config/secrets.json when a runtime_secrets record is deleted", async () => {
    const superuserPb = createPbConnection();
    await authDefaultSuperuserWithEmailAndPassword({ pb: superuserPb });

    await superuserPb.collection(runtimeSecretsCollectionName).create({
      key: "stays",
      value: "staysValue",
    });
    const removed = await superuserPb.collection(runtimeSecretsCollectionName).create({
      key: "goes",
      value: "goesValue",
    });

    expect(readSecretsFromFile()).toEqual({
      stays: "staysValue",
      goes: "goesValue",
    });

    await superuserPb.collection(runtimeSecretsCollectionName).delete(removed.id);

    expect(readSecretsFromFile()).toEqual({ stays: "staysValue" });
  });
});