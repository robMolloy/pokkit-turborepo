import { userPayloadBuilder, usersCollectionName } from "@repo/pocketbase-ts-helpers";
import {
  getPbFilePath,
  getPbServeUrl,
  killPbInstance,
  servePb,
  superusersCollectionName,
  truncatePbCollections,
  upsertPbAdminCredentialsFromCli,
} from "@repo/pokkit-testing";
import { superuserEmail, superuserPassword } from "@repo/sport-monks-ts-helpers";
import { globalUserPermissionsCollectionName } from "@repo/user-permissions-global-pb-ts-helpers";
import fse from "fs-extra";
import PocketBase from "pocketbase";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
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

const sportmonksRequestPayloadsIndexedOnCollectionNames = {
  sportmonks_leagues_requests: {},
  sportmonks_fixtures_by_season_id_requests: { sportmonks_seasonId: 1 },
  sportmonks_seasons_requests: {},
  sportmonks_match_details_by_fixture_id_requests: { sportmonks_fixtureId: 1 },
  sportmonks_match_details_watcher_requests_by_fixture_id: { sportmonks_fixtureId: 1 },
  sportmonks_match_details_by_date_range_requests: {
    starting_at: "2026-01-01",
    ending_at: "2026-01-01",
    sportmonks_league_id: 1,
  },
  sportmonks_teams_by_season_id_requests: { sportmonks_seasonId: 1 },
  sportmonks_standings_requests: {},
} as const;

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
] as const;

const testFn = (p: { pb: PocketBase }) => {
  const resps = Object.entries(sportmonksRequestPayloadsIndexedOnCollectionNames).map(
    async ([collectionName, payload]) => {
      try {
        const requestResponse = await p.pb.collection(collectionName).create(payload);
        return { success: true, data: requestResponse } as const;
      } catch (error) {
        return { success: false, error } as const;
      }
    },
  );
  return Promise.all(resps);
};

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

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    await superuserPb.collection("pb_config_runtime_secrets").create({
      key: "sportmonks_api_token",
      value: "qlIi7jlq55IX60MviOjTw7OuMkHbleCuakmvOz54Ro7rHUNyODvLxLZwMalk",
    });
  });

  afterAll(async () => {
    killPbInstance({ pbPortNumber });
    await fse.remove(pbDirPath);
  });

  beforeEach(async () => {
    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    for (const collectionName of sportmonksCollectionNamesInReverseMigrationFileNameOrder) {
      await superuserPb.collections.truncate(collectionName);
    }

    await truncatePbCollections({
      pbPortNumber,
      superuserEmail,
      superuserPassword,
      ignoreCollections: [
        superusersCollectionName,
        "pb_config_runtime_secrets",
        ...sportmonksCollectionNamesInReverseMigrationFileNameOrder,
      ],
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

    const permissionsResponse = await superuserPb
      .collection(globalUserPermissionsCollectionName)
      .getOne(userResp.record.id);
    expect(permissionsResponse).toMatchObject({ role: "superadmin", status: "approved" });
    const runtimeSecretsResponse = await superuserPb
      .collection("pb_config_runtime_secrets")
      .getFirstListItem(`key="sportmonks_api_token"`);
    expect(runtimeSecretsResponse).toMatchObject({
      key: "sportmonks_api_token",
      value: "qlIi7jlq55IX60MviOjTw7OuMkHbleCuakmvOz54Ro7rHUNyODvLxLZwMalk",
    });

    const resps = await testFn({ pb });
    console.log(resps);
    expect(resps.every((resp) => resp.success)).toBe(true);
  });

  it("unapproved superadmin failure", async () => {
    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const userPayload = userPayloadBuilder.forCreateRandomData();
    const pb = createPbConnection();
    const userRecord = await pb.collection(usersCollectionName).create(userPayload);
    await pb
      .collection(usersCollectionName)
      .authWithPassword(userPayload.email, userPayload.password);

    const globalUserPermission = await superuserPb
      .collection(globalUserPermissionsCollectionName)
      .getFirstListItem(`userId="${userRecord.id}"`);
    await superuserPb.collection(globalUserPermissionsCollectionName).update(globalUserPermission.id, {
      userId: userRecord.id,
      role: "superadmin",
      status: "pending",
    });

    const resps = await testFn({ pb });
    expect(resps.every((resp) => !resp.success)).toBe(true);
  });

  it("blocked superadmin failure", async () => {
    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const userPayload = userPayloadBuilder.forCreateRandomData();
    const pb = createPbConnection();
    const userRecord = await pb.collection(usersCollectionName).create(userPayload);
    await pb
      .collection(usersCollectionName)
      .authWithPassword(userPayload.email, userPayload.password);

    const globalUserPermission = await superuserPb
      .collection(globalUserPermissionsCollectionName)
      .getFirstListItem(`userId="${userRecord.id}"`);
    await superuserPb.collection(globalUserPermissionsCollectionName).update(globalUserPermission.id, {
      userId: userRecord.id,
      role: "superadmin",
      status: "blocked",
    });

    const resps = await testFn({ pb });
    expect(resps.every((resp) => !resp.success)).toBe(true);
  });

  it("approved admin failure", async () => {
    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const userPayload = userPayloadBuilder.forCreateRandomData();
    const pb = createPbConnection();
    const userRecord = await pb.collection(usersCollectionName).create(userPayload);
    await pb
      .collection(usersCollectionName)
      .authWithPassword(userPayload.email, userPayload.password);

    const globalUserPermission = await superuserPb
      .collection(globalUserPermissionsCollectionName)
      .getFirstListItem(`userId="${userRecord.id}"`);
    await superuserPb.collection(globalUserPermissionsCollectionName).update(globalUserPermission.id, {
      userId: userRecord.id,
      role: "admin",
      status: "approved",
    });

    const resps = await testFn({ pb });
    expect(resps.every((resp) => !resp.success)).toBe(true);
  });

  it("unapproved admin failure", async () => {
    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const userPayload = userPayloadBuilder.forCreateRandomData();
    const pb = createPbConnection();
    const userRecord = await pb.collection(usersCollectionName).create(userPayload);
    await pb
      .collection(usersCollectionName)
      .authWithPassword(userPayload.email, userPayload.password);

    const globalUserPermission = await superuserPb
      .collection(globalUserPermissionsCollectionName)
      .getFirstListItem(`userId="${userRecord.id}"`);
    await superuserPb.collection(globalUserPermissionsCollectionName).update(globalUserPermission.id, {
      userId: userRecord.id,
      role: "admin",
      status: "pending",
    });

    const resps = await testFn({ pb });
    expect(resps.every((resp) => !resp.success)).toBe(true);
  });

  it("blocked admin failure", async () => {
    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const userPayload = userPayloadBuilder.forCreateRandomData();
    const pb = createPbConnection();
    const userRecord = await pb.collection(usersCollectionName).create(userPayload);
    await pb
      .collection(usersCollectionName)
      .authWithPassword(userPayload.email, userPayload.password);

    const globalUserPermission = await superuserPb
      .collection(globalUserPermissionsCollectionName)
      .getFirstListItem(`userId="${userRecord.id}"`);
    await superuserPb.collection(globalUserPermissionsCollectionName).update(globalUserPermission.id, {
      userId: userRecord.id,
      role: "admin",
      status: "blocked",
    });

    const resps = await testFn({ pb });
    expect(resps.every((resp) => !resp.success)).toBe(true);
  });

  it("approved standard failure", async () => {
    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const userPayload = userPayloadBuilder.forCreateRandomData();
    const pb = createPbConnection();
    const userRecord = await pb.collection(usersCollectionName).create(userPayload);
    await pb
      .collection(usersCollectionName)
      .authWithPassword(userPayload.email, userPayload.password);

    const globalUserPermission = await superuserPb
      .collection(globalUserPermissionsCollectionName)
      .getFirstListItem(`userId="${userRecord.id}"`);
    await superuserPb.collection(globalUserPermissionsCollectionName).update(globalUserPermission.id, {
      userId: userRecord.id,
      role: "standard",
      status: "approved",
    });

    const resps = await testFn({ pb });
    expect(resps.every((resp) => !resp.success)).toBe(true);
  });

  it("unapproved standard failure", async () => {
    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const userPayload = userPayloadBuilder.forCreateRandomData();
    const pb = createPbConnection();
    const userRecord = await pb.collection(usersCollectionName).create(userPayload);
    await pb
      .collection(usersCollectionName)
      .authWithPassword(userPayload.email, userPayload.password);

    const globalUserPermission = await superuserPb
      .collection(globalUserPermissionsCollectionName)
      .getFirstListItem(`userId="${userRecord.id}"`);
    await superuserPb.collection(globalUserPermissionsCollectionName).update(globalUserPermission.id, {
      userId: userRecord.id,
      role: "standard",
      status: "pending",
    });

    const resps = await testFn({ pb });
    expect(resps.every((resp) => !resp.success)).toBe(true);
  });

  it("blocked standard failure", async () => {
    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const userPayload = userPayloadBuilder.forCreateRandomData();
    const pb = createPbConnection();
    const userRecord = await pb.collection(usersCollectionName).create(userPayload);
    await pb
      .collection(usersCollectionName)
      .authWithPassword(userPayload.email, userPayload.password);

    const globalUserPermission = await superuserPb
      .collection(globalUserPermissionsCollectionName)
      .getFirstListItem(`userId="${userRecord.id}"`);
    await superuserPb.collection(globalUserPermissionsCollectionName).update(globalUserPermission.id, {
      userId: userRecord.id,
      role: "standard",
      status: "blocked",
    });

    const resps = await testFn({ pb });
    expect(resps.every((resp) => !resp.success)).toBe(true);
  });
});
