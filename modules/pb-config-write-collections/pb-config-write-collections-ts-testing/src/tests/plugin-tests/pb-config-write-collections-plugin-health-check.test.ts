import {
  getPbFilePath,
  getPbServeUrl,
  getPokkitDbCollectionsFilePath,
  killPbInstance,
  servePb,
  superusersCollectionName,
  truncatePbCollections,
  upsertPbAdminCredentialsFromCli,
} from "@repo/pokkit-testing";
import fse from "fs-extra";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  superuserEmail,
  superuserPassword,
} from "../../../../pb-config-write-collections-ts-helpers";
import { PocketBase } from "../../config/pocketbaseConfig";
import { sourceTestBuildDirPath } from "../_testConstants";
import { testsContext } from "../_testsContext";
import { safeJsonParse } from "@repo/pokkit-utils";
import { collectionsBaseSchema } from "@repo/pocketbase-ts-helpers";
const testContext = testsContext.pbConfigWriteCollectionsPlugin;
const testSuiteName = testContext.name;

const pbPortNumber = testContext.portNumber;
const pbDirPath = `./.test-environments/_sandboxes/${testSuiteName}`;
const logFilePath = `./.test-environments/_logs/${testSuiteName}`;
const pbFilePath = getPbFilePath({ pbDirPath });
const pbServeUrl = getPbServeUrl({ pbPortNumber });

const createPbConnection = () => new PocketBase(pbServeUrl);

describe("pb-config-write-collections", () => {
  beforeAll(async () => {
    await killPbInstance({ pbPortNumber });

    fse.removeSync(pbDirPath);
    fse.copySync(sourceTestBuildDirPath, pbDirPath);
    fse.removeSync(getPokkitDbCollectionsFilePath({ pbDirPath }));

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

  it("writes pb_config/collections.json after serve", () => {
    const collectionsFilePath = getPokkitDbCollectionsFilePath({ pbDirPath });
    expect(fse.existsSync(collectionsFilePath)).toBe(true);
  });
  it("writes pb_config/collections.json after serve", async () => {
    const superuserPb = createPbConnection();

    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const collectionsFilePath = getPokkitDbCollectionsFilePath({ pbDirPath });
    const orginalCollectionsFromPbConfigCollectionsFile = safeJsonParse(
      fse.readFileSync(collectionsFilePath, "utf8"),
    );

    if (!orginalCollectionsFromPbConfigCollectionsFile.success)
      return expect(orginalCollectionsFromPbConfigCollectionsFile.success).toBe(true);

    const parsedOrginalCollectionsFromPbConfigCollectionsFile = collectionsBaseSchema.safeParse(
      orginalCollectionsFromPbConfigCollectionsFile.data,
    );

    if (!parsedOrginalCollectionsFromPbConfigCollectionsFile.success)
      return expect(parsedOrginalCollectionsFromPbConfigCollectionsFile.success).toBe(true);

    const exampleCollectionName = "exampleBase";
    expect(
      parsedOrginalCollectionsFromPbConfigCollectionsFile.data.some(
        (c) => c.name === exampleCollectionName,
      ),
    ).toBe(false);

    await superuserPb.collections.create({
      name: exampleCollectionName,
      type: "base",
      fields: [{ name: "exampleField", type: "bool" }],
    });

    const collections = await superuserPb.collections.getFullList();
    expect(collections.some((c) => c.name === exampleCollectionName)).toBe(true);

    expect(fse.existsSync(collectionsFilePath)).toBe(true);
  });
});
