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
import PocketBase from "pocketbase";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { sourceTestBuildDirPath } from "../_testConstants";
import { testsContext } from "../_testsContext";

const testContext = testsContext.collectionCreateRulesTests;
const testSuiteName = testContext.name;

const pbPortNumber = testContext.portNumber;
const pbDirPath = `./.test-environments/_sandboxes/${testSuiteName}`;
const logFilePath = `./.test-environments/_logs/${testSuiteName}`;
const pbFilePath = getPbFilePath({ pbDirPath });
const pbServeUrl = getPbServeUrl({ pbPortNumber });

const superuserEmail = "admin@admin.com";
const superuserPassword = "admin@admin.com";

const usersCollectionName = "users";

const approvedGlobalSuperadminCreateRule =
  '@collection.globalUserPermissions.userId ?= @request.auth.id \n&& @collection.globalUserPermissions.role ?= "superadmin"\n&& @collection.globalUserPermissions.status ?= "approved"';

const sportmonksCollectionNamesInMigrationFileNameOrder = [
  "sportmonks_leagues",
  "sportmonks_leagues_requests",
  "sportmonks_leagues_responses",
  "sportmonks_fixtures",
  "sportmonks_fixtures_by_season_id_requests",
  "sportmonks_fixtures_by_season_id_responses",
  "sportmonks_seasons",
  "sportmonks_seasons_requests",
  "sportmonks_seasons_responses",
  "sportmonks_match_details_by_fixture_id_requests",
  "sportmonks_match_detail_singular_responses",
  "sportmonks_match_details",
  "sportmonks_match_details_watcher_requests_by_fixture_id",
  "sportmonks_match_details_watcher_by_fixture_id",
  "sportmonks_match_details_by_date_range_requests",
  "sportmonks_match_detail_plural_responses",
  "sportmonks_teams",
  "sportmonks_teams_by_season_id_requests",
  "sportmonks_teams_by_season_id_responses",
  "sportmonks_standings",
  "sportmonks_standings_requests",
  "sportmonks_standings_responses",
] as const;

/** Entity collections only — request/response rows run Sport Monks fetch hooks after create. */
const sportmonksEntityCollectionNamesAllowingEmptyRecordCreate = [
  "sportmonks_leagues",
  "sportmonks_fixtures",
  "sportmonks_seasons",
  "sportmonks_match_details",
  "sportmonks_teams",
  "sportmonks_standings",
] as const;

describe.sequential("collection-create-rules-tests", () => {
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
    const pb = new PocketBase(pbServeUrl);
    const isHealthy = await pb.health.check();
    expect(isHealthy.code).toBe(200);
  });

  it.each(sportmonksCollectionNamesInMigrationFileNameOrder)(
    "%s — createRule requires approved global superadmin",
    async (collectionName) => {
      const pb = new PocketBase(pbServeUrl);
      await pb
        .collection(superusersCollectionName)
        .authWithPassword(superuserEmail, superuserPassword);

      const collections = await pb.collections.getFullList();
      const collection = collections.find((c) => c.name === collectionName);
      expect(collection?.createRule).toBe(approvedGlobalSuperadminCreateRule);
    },
  );

  it.each(sportmonksCollectionNamesInMigrationFileNameOrder)(
    "%s — rejects create when unauthenticated",
    async (collectionName) => {
      const pb = new PocketBase(pbServeUrl);
      await expect(pb.collection(collectionName).create({})).rejects.toThrow();
    },
  );

  it.each(sportmonksCollectionNamesInMigrationFileNameOrder)(
    "%s — rejects create when auth user is not approved global superadmin",
    async (collectionName) => {
      const password = "testpassword123";
      const approvedSuperadminEmail = `approved-${crypto.randomUUID()}@example.com`;
      const standardUserEmail = `standard-${crypto.randomUUID()}@example.com`;

      const approvedSuperadminPb = new PocketBase(pbServeUrl);
      await approvedSuperadminPb.collection(usersCollectionName).create({
        email: approvedSuperadminEmail,
        password,
        passwordConfirm: password,
      });
      await approvedSuperadminPb
        .collection(usersCollectionName)
        .authWithPassword(approvedSuperadminEmail, password);

      const standardUserPb = new PocketBase(pbServeUrl);
      await standardUserPb.collection(usersCollectionName).create({
        email: standardUserEmail,
        password,
        passwordConfirm: password,
      });
      await standardUserPb
        .collection(usersCollectionName)
        .authWithPassword(standardUserEmail, password);

      await expect(standardUserPb.collection(collectionName).create({})).rejects.toThrow();
    },
  );

  it.each(sportmonksEntityCollectionNamesAllowingEmptyRecordCreate)(
    "%s — allows create as approved global superadmin user",
    async (collectionName) => {
      const password = "testpassword123";
      const approvedSuperadminEmail = `approved-${crypto.randomUUID()}@example.com`;

      const approvedSuperadminPb = new PocketBase(pbServeUrl);
      await approvedSuperadminPb.collection(usersCollectionName).create({
        email: approvedSuperadminEmail,
        password,
        passwordConfirm: password,
      });
      await approvedSuperadminPb
        .collection(usersCollectionName)
        .authWithPassword(approvedSuperadminEmail, password);

      const created = await approvedSuperadminPb.collection(collectionName).create({});
      expect(created.id).toBeTruthy();
    },
  );
});