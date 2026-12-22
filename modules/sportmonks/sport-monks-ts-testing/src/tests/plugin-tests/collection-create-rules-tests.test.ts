import {
  getPbFilePath,
  getPbServeUrl,
  killPbInstance,
  servePb,
  superusersCollectionName,
  truncatePbCollections,
  upsertPbAdminCredentialsFromCli,
} from "@repo/pokkit-testing";
import { usersCollectionName, userPayloadBuilder } from "@repo/pocketbase-ts-helpers";
import {
  globalUserPermissionsCollectionName,
  globalUserPermissionsPayloadBuilder,
  type TGlobalUserPermissionsRole,
  type TGlobalUserPermissionsStatus,
} from "@repo/user-permissions-global-pb-ts-helpers";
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

/** Entity collections — create completes without Sport Monks post-create fetch hooks failing the request. */
const sportmonksEntityCollectionNamesAllowingEmptyRecordCreate = new Set([
  "sportmonks_leagues",
  "sportmonks_fixtures",
  "sportmonks_seasons",
  "sportmonks_match_details",
  "sportmonks_teams",
  "sportmonks_standings",
]);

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

  it("allows create on each collection as approved global superadmin user", async () => {
    const userPayload = userPayloadBuilder.forCreateRandomData();
    const userPb = new PocketBase(pbServeUrl);
    await userPb.collection(usersCollectionName).create(userPayload);
    await userPb
      .collection(usersCollectionName)
      .authWithPassword(userPayload.email, userPayload.password);

    for (const collectionName of sportmonksCollectionNamesInMigrationFileNameOrder) {
      if (!sportmonksEntityCollectionNamesAllowingEmptyRecordCreate.has(collectionName)) {
        continue;
      }
      const created = await userPb.collection(collectionName).create({});
      expect(created.id, collectionName).toBeTruthy();
    }
  });

  it("rejects create on each collection when not logged in", async () => {
    const pb = new PocketBase(pbServeUrl);
    for (const collectionName of sportmonksCollectionNamesInMigrationFileNameOrder) {
      await expect(pb.collection(collectionName).create({}), collectionName).rejects.toThrow();
    }
  });

  it("rejects create on each collection as pending global superadmin user", async () => {
    await expectCreateRejectedForEachSportmonksCollectionAsGlobalUser({
      role: "superadmin",
      status: "pending",
    });
  });

  it("rejects create on each collection as blocked global superadmin user", async () => {
    await expectCreateRejectedForEachSportmonksCollectionAsGlobalUser({
      role: "superadmin",
      status: "blocked",
    });
  });

  it("rejects create on each collection as pending global admin user", async () => {
    await expectCreateRejectedForEachSportmonksCollectionAsGlobalUser({
      role: "admin",
      status: "pending",
    });
  });

  it("rejects create on each collection as approved global admin user", async () => {
    await expectCreateRejectedForEachSportmonksCollectionAsGlobalUser({
      role: "admin",
      status: "approved",
    });
  });

  it("rejects create on each collection as blocked global admin user", async () => {
    await expectCreateRejectedForEachSportmonksCollectionAsGlobalUser({
      role: "admin",
      status: "blocked",
    });
  });

  it("rejects create on each collection as pending global standard user", async () => {
    await expectCreateRejectedForEachSportmonksCollectionAsGlobalUser({
      role: "standard",
      status: "pending",
    });
  });

  it("rejects create on each collection as approved global standard user", async () => {
    await expectCreateRejectedForEachSportmonksCollectionAsGlobalUser({
      role: "standard",
      status: "approved",
    });
  });

  it("rejects create on each collection as blocked global standard user", async () => {
    await expectCreateRejectedForEachSportmonksCollectionAsGlobalUser({
      role: "standard",
      status: "blocked",
    });
  });
});

async function expectCreateRejectedForEachSportmonksCollectionAsGlobalUser(p: {
  role: TGlobalUserPermissionsRole;
  status: TGlobalUserPermissionsStatus;
}) {
  const approvedSuperadminPayload = userPayloadBuilder.forCreateRandomData();
  const approvedSuperadminPb = new PocketBase(pbServeUrl);
  await approvedSuperadminPb.collection(usersCollectionName).create(approvedSuperadminPayload);
  await approvedSuperadminPb
    .collection(usersCollectionName)
    .authWithPassword(approvedSuperadminPayload.email, approvedSuperadminPayload.password);

  const targetPayload = userPayloadBuilder.forCreateRandomData();
  const targetUserRecord = await approvedSuperadminPb
    .collection(usersCollectionName)
    .create(targetPayload);
  await approvedSuperadminPb.collection(globalUserPermissionsCollectionName).create(
    globalUserPermissionsPayloadBuilder.forCreateData({
      userId: targetUserRecord.id,
      role: p.role,
      status: p.status,
    }),
  );

  const targetPb = new PocketBase(pbServeUrl);
  await targetPb
    .collection(usersCollectionName)
    .authWithPassword(targetPayload.email, targetPayload.password);

  for (const collectionName of sportmonksCollectionNamesInMigrationFileNameOrder) {
    await expect(targetPb.collection(collectionName).create({}), collectionName).rejects.toThrow();
  }
}