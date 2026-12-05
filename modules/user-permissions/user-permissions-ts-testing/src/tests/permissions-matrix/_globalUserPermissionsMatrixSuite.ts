import {
  getPbFilePath,
  getPbServeUrl,
  killPbInstance,
  servePb,
  truncatePbCollections,
  upsertPbAdminCredentialsFromCli,
} from "@repo/pokkit-testing";
import { superuserEmail, superuserPassword } from "@repo/add-default-superuser-pb-ts-helpers";
import { superusersCollectionName } from "@repo/pocketbase-ts-helpers";
import fse from "fs-extra";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
import { PocketBase } from "../../config/pocketbaseConfig";
import { sourceTestBuildDirPath } from "../_testConstants";

export function setupGlobalUserPermissionsMatrixSuite(testMetadata: {
  name: string;
  portNumber: number;
}) {
  const testSuiteName = testMetadata.name;
  const pbPortNumber = testMetadata.portNumber;
  const pbDirPath = `./.test-environments/_sandboxes/${testSuiteName}`;
  const logFilePath = `./.test-environments/_logs/${testSuiteName}`;
  const pbFilePath = getPbFilePath({ pbDirPath });
  const pbServeUrl = getPbServeUrl({ pbPortNumber });
  const createPbConnection = () => new PocketBase(pbServeUrl);

  const registerLifecycleHooks = () => {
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
  };

  return { testSuiteName, createPbConnection, registerLifecycleHooks };
}