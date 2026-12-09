import {
  getPbFilePath,
  getPbServeUrl,
  getPokkitDbSecretsFilePath,
  killPbInstance,
  servePb,
  superusersCollectionName,
  upsertPbAdminCredentialsFromCli,
} from "@repo/pokkit-testing";
import fse from "fs-extra";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { pbConfigRuntimeSecretsCollectionName } from "../../../../pb-config-runtime-secrets-ts-helpers";
import { PocketBase } from "../../config/pocketbaseConfig";
import { sourceTestBuildDirPath } from "../_testConstants";
import { testsContext } from "../_testsContext";

const testContext = testsContext.pbConfigRuntimeSecretsLoadFromFile;
const testSuiteName = testContext.name;

const pbPortNumber = testContext.portNumber;
const pbDirPath = `./.test-environments/_sandboxes/${testSuiteName}`;
const logFilePath = `./.test-environments/_logs/${testSuiteName}`;
const pbFilePath = getPbFilePath({ pbDirPath });
const pbServeUrl = getPbServeUrl({ pbPortNumber });
const secretsFilePath = getPokkitDbSecretsFilePath({ pbDirPath });

const superuserEmail = "admin@admin.com";
const superuserPassword = "admin@admin.com";

describe("pb-config-runtime-secrets load from secrets file on serve", () => {
  beforeAll(async () => {
    await killPbInstance({ pbPortNumber });

    fse.removeSync(pbDirPath);
    fse.copySync(sourceTestBuildDirPath, pbDirPath);
    fse.ensureDirSync(`${pbDirPath}/pb_config`);
    fse.writeJsonSync(secretsFilePath, {
      fileOnlyKey: "fromSecretsFile",
    });

    await servePb({ pbFilePath, pbPortNumber, logFilePath });
    await upsertPbAdminCredentialsFromCli({ pbFilePath, superuserEmail, superuserPassword });
  });

  afterAll(async () => {
    killPbInstance({ pbPortNumber });
    await fse.remove(pbDirPath);
  });

  it("imports pb_config/secrets.json into pb_config_runtime_secrets on startup", async () => {
    const superuserPb = new PocketBase(pbServeUrl);
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const secrets = await superuserPb.collection(pbConfigRuntimeSecretsCollectionName).getFullList();
    expect(secrets).toEqual([
      expect.objectContaining({ key: "fileOnlyKey", value: "fromSecretsFile" }),
    ]);
  });
});