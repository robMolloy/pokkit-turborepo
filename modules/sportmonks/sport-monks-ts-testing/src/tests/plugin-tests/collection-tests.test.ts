import {
  getPbFilePath,
  getPbServeUrl,
  killPbInstance,
  migrateDownFromCli,
  servePb,
  superusersCollectionName,
  truncatePbCollections,
  upsertPbAdminCredentialsFromCli,
} from "@repo/pokkit-testing";
import fse from "fs-extra";
import PocketBase from "pocketbase";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { sourceTestBuildDirPath } from "../_testConstants";
import { testsContext } from "../_testsContext";

const testContext = testsContext.collectionTests;
const testSuiteName = testContext.name;

const pbPortNumber = testContext.portNumber;
const pbDirPath = `./.test-environments/_sandboxes/${testSuiteName}`;
const logFilePath = `./.test-environments/_logs/${testSuiteName}`;
const pbFilePath = getPbFilePath({ pbDirPath });
const pbServeUrl = getPbServeUrl({ pbPortNumber });

const createPbConnection = () => new PocketBase(pbServeUrl);

const superuserEmail = "admin@admin.com";
const superuserPassword = "admin@admin.com";

describe("collection-tests", () => {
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

  it("is connection healthy", async () => {
    const pb = createPbConnection();
    const isHealthy = await pb.health.check();
    expect(isHealthy.code).toBe(200);
  });

  it("exposes every sportmonks collection", async () => {
    const expectedCollectionNames = [
      "sportmonks_fixtures",
      "sportmonks_fixtures_by_season_id_requests",
      "sportmonks_fixtures_by_season_id_responses",
      "sportmonks_leagues",
      "sportmonks_leagues_requests",
      "sportmonks_leagues_responses",
      "sportmonks_match_detail_plural_responses",
      "sportmonks_match_detail_singular_responses",
      "sportmonks_match_details",
      "sportmonks_match_details_by_date_range_requests",
      "sportmonks_match_details_by_fixture_id_requests",
      "sportmonks_match_details_watcher_by_fixture_id",
      "sportmonks_match_details_watcher_requests_by_fixture_id",
      "sportmonks_seasons",
      "sportmonks_seasons_requests",
      "sportmonks_seasons_responses",
      "sportmonks_standings",
      "sportmonks_standings_requests",
      "sportmonks_standings_responses",
      "sportmonks_teams",
      "sportmonks_teams_by_season_id_requests",
      "sportmonks_teams_by_season_id_responses",
    ];

    const pb = new PocketBase(pbServeUrl);
    await pb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const collections = await pb.collections.getFullList();
    const collectionNames = collections.map((collection) => collection.name);

    for (const expectedCollectionName of expectedCollectionNames) {
      expect(collectionNames).toContain(expectedCollectionName);
    }
  });
});

const migrateDownTestContext = testsContext.collectionTestsMigrateDown;
const migrateDownTestSuiteName = migrateDownTestContext.name;
const migrateDownPbPortNumber = migrateDownTestContext.portNumber;
const migrateDownPbDirPath = `./.test-environments/_sandboxes/${migrateDownTestSuiteName}`;
const migrateDownLogFilePath = `./.test-environments/_logs/${migrateDownTestSuiteName}`;
const migrateDownPbFilePath = getPbFilePath({ pbDirPath: migrateDownPbDirPath });
const migrateDownPbServeUrl = getPbServeUrl({ pbPortNumber: migrateDownPbPortNumber });

describe("collection-tests migrate down", () => {
  beforeAll(async () => {
    await killPbInstance({ pbPortNumber: migrateDownPbPortNumber });

    fse.removeSync(migrateDownPbDirPath);
    fse.copySync(sourceTestBuildDirPath, migrateDownPbDirPath);

    await servePb({
      pbFilePath: migrateDownPbFilePath,
      pbPortNumber: migrateDownPbPortNumber,
      logFilePath: migrateDownLogFilePath,
    });
    await upsertPbAdminCredentialsFromCli({
      pbFilePath: migrateDownPbFilePath,
      superuserEmail,
      superuserPassword,
    });
  });

  afterAll(async () => {
    killPbInstance({ pbPortNumber: migrateDownPbPortNumber });
    await fse.remove(migrateDownPbDirPath);
  });

  it("removes each sportmonks collection when migrating down in reverse migration file name order", async () => {
    const migrateDownHelperSuperuserEmail = "migrate-down-helper@helper.com";
    const migrateDownHelperSuperuserPassword = "migrate-down-helper@helper.com";

    const pbBeforeMigrateDown = new PocketBase(migrateDownPbServeUrl);
    await pbBeforeMigrateDown
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await pbBeforeMigrateDown.collection(superusersCollectionName).create({
      email: migrateDownHelperSuperuserEmail,
      password: migrateDownHelperSuperuserPassword,
      passwordConfirm: migrateDownHelperSuperuserPassword,
    });

    await migrateDownFromCli({ pbFilePath: migrateDownPbFilePath, qty: 1 });
    await migrateDownFromCli({ pbFilePath: migrateDownPbFilePath, qty: 1 });

    const sportmonksCollectionNamesInReverseMigrationFileNameOrder = [
      "sportmonks_standings_responses",
      "sportmonks_standings_requests",
      "sportmonks_standings",
      "sportmonks_teams_by_season_id_responses",
      "sportmonks_teams_by_season_id_requests",
      "sportmonks_teams",
      "sportmonks_match_detail_plural_responses",
      "sportmonks_match_details_by_date_range_requests",
      "sportmonks_match_details_watcher_by_fixture_id",
      "sportmonks_match_details_watcher_requests_by_fixture_id",
      "sportmonks_match_details",
      "sportmonks_match_detail_singular_responses",
      "sportmonks_match_details_by_fixture_id_requests",
      "sportmonks_seasons_responses",
      "sportmonks_seasons_requests",
      "sportmonks_seasons",
      "sportmonks_fixtures_by_season_id_responses",
      "sportmonks_fixtures_by_season_id_requests",
      "sportmonks_fixtures",
      "sportmonks_leagues_responses",
      "sportmonks_leagues_requests",
      "sportmonks_leagues",
    ];

    for (const removedCollectionName of sportmonksCollectionNamesInReverseMigrationFileNameOrder) {
      await migrateDownFromCli({ pbFilePath: migrateDownPbFilePath, qty: 1 });

      const pb = new PocketBase(migrateDownPbServeUrl);
      await pb
        .collection(superusersCollectionName)
        .authWithPassword(migrateDownHelperSuperuserEmail, migrateDownHelperSuperuserPassword);

      const collections = await pb.collections.getFullList();
      const collectionNames = collections.map((collection) => collection.name);

      expect(collectionNames).not.toContain(removedCollectionName);
    }
  });
});