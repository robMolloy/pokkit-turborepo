import {
  getPbFilePath,
  getPbServeUrl,
  killPbInstance,
  servePb,
  superusersCollectionName,
  truncatePbCollections,
  upsertPbAdminCredentialsFromCli,
} from "@repo/pokkit-testing";
import { globalUserPermissionsCollectionName } from "@repo/user-permissions-global-pb-ts-helpers";
import { usersCollectionName, userPayloadBuilder } from "@repo/pocketbase-ts-helpers";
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

const sportmonksRequestCollectionNames = [
  "sportmonks_leagues_requests",
  "sportmonks_fixtures_by_season_id_requests",
  "sportmonks_seasons_requests",
  "sportmonks_match_details_by_fixture_id_requests",
  "sportmonks_match_details_watcher_requests_by_fixture_id",
  "sportmonks_match_details_by_date_range_requests",
  "sportmonks_teams_by_season_id_requests",
  "sportmonks_standings_requests",
] as const;

/*
global permissions matrix

approved superadmin success
unapproved superadmin failure
blocked superadmin failure

approved admin success
unapproved admin failure
blocked admin failure

approved standard success
unapproved standard failure
blocked standard failure
*/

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

  it("user can log in successfully", async () => {
    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const userPayload = userPayloadBuilder.forCreateRandomData();
    const pb = createPbConnection();
    await pb.collection(usersCollectionName).create(userPayload);
    const userResp = await pb
      .collection(usersCollectionName)
      .authWithPassword(userPayload.email, userPayload.password);

    const response = await superuserPb
      .collection(globalUserPermissionsCollectionName)
      .getOne(userResp.record.id);
    expect(response).toMatchObject({ role: "superadmin", status: "approved" });

    for (const collectionName of sportmonksRequestCollectionNames) {
      const requestResponse = await pb.collection(collectionName).create({});
      expect(requestResponse).toMatchObject({ id: requestResponse.id, collectionName });
    }
  });
});
