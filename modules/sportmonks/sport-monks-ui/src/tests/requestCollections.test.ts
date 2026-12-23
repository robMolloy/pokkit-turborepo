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

import { sportMonksFixturesBySeasonIdRequestsCollectionName } from "../modules/sportMonksFixturesBySeasonIdRequests/sportMonksFixturesBySeasonIdRequestsCollection";
import { sportMonksLeaguesRequestsCollectionName } from "../modules/sportMonksLeaguesRequests/sportMonksLeaguesRequestsCollection";
import { sportMonksMatchDetailsByFixtureIdRequestsCollectionName } from "../modules/sportMonksMatchDetailsByFixtureIdRequests/sportMonksMatchDetailsByFixtureIdRequestsCollection";
import { sportMonksSeasonsRequestsCollectionName } from "../modules/sportMonksSeasonsRequests/sportMonksSeasonsRequestsCollection";
import { sportMonksStandingsRequestsCollectionName } from "../modules/sportMonksStandingsRequests/sportMonksStandingsRequestsCollection";
import { sportMonksTeamsBySeasonIdRequestsCollectionName } from "../modules/sportMonksTeamsBySeasonIdRequests/sportMonksTeamsBySeasonIdRequestsCollection";
import { sourceTestBuildDirPath } from "./_testConstants";
import { testsContext } from "./_testsContext";

/** PocketBase request collections defined in sport-monks-ui `*RequestsCollection` modules. */
export const sportMonksUiRequestCollectionNames = [
  sportMonksLeaguesRequestsCollectionName,
  sportMonksFixturesBySeasonIdRequestsCollectionName,
  sportMonksSeasonsRequestsCollectionName,
  sportMonksMatchDetailsByFixtureIdRequestsCollectionName,
  sportMonksTeamsBySeasonIdRequestsCollectionName,
  sportMonksStandingsRequestsCollectionName,
] as const;

const testContext = testsContext.requestCollections;
const testSuiteName = testContext.name;

const pbPortNumber = testContext.portNumber;
const pbDirPath = `./.test-environments/_sandboxes/${testSuiteName}`;
const logFilePath = `./.test-environments/_logs/${testSuiteName}`;
const pbFilePath = getPbFilePath({ pbDirPath });
const pbServeUrl = getPbServeUrl({ pbPortNumber });

const createPbConnection = () => new PocketBase(pbServeUrl);

const superuserEmail = "admin@admin.com";
const superuserPassword = "admin@admin.com";

describe("request-collections", () => {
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

  it.todo("exposes each sport-monks-ui request collection");
  it.todo("creates a request record on each sport-monks-ui request collection");
});