import {
  type TUserPayloadCreateData,
  userPayloadBuilder,
  usersCollectionName,
} from "@repo/pocketbase-ts-helpers";
import {
  getPbFilePath,
  getPbServeUrl,
  killPbInstance,
  servePb,
  superusersCollectionName,
  upsertPbAdminCredentialsFromCli,
} from "@repo/pokkit-testing";
import { superuserEmail, superuserPassword } from "@repo/sport-monks-ts-helpers";
import {
  globalUserPermissionsCollectionName,
  globalUserPermissionsPayloadBuilder,
  type TGlobalUserPermissionsRole,
  type TGlobalUserPermissionsStatus,
} from "@repo/user-permissions-global-pb-ts-helpers";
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

const createNewUserWithGlobalPermission = async (p: {
  role: TGlobalUserPermissionsRole;
  status: TGlobalUserPermissionsStatus;
  userPayload?: TUserPayloadCreateData;
}) => {
  const userPayload = p.userPayload ?? userPayloadBuilder.forCreateRandomData();
  const userPb = createPbConnection();
  const userRecord = await userPb.collection(usersCollectionName).create(userPayload);

  const superuserPb = createPbConnection();
  await superuserPb
    .collection(superusersCollectionName)
    .authWithPassword(superuserEmail, superuserPassword);

  const permissionData = globalUserPermissionsPayloadBuilder.forCreateData({
    userId: userRecord.id,
    role: p.role,
    status: p.status,
  });

  const existingPermissions = await superuserPb
    .collection(globalUserPermissionsCollectionName)
    .getList(1, 1, { filter: `userId = "${userRecord.id}"` });

  const existingPermission = existingPermissions.items[0];
  const globalUserPermissionsRecord = existingPermission
    ? await superuserPb
        .collection(globalUserPermissionsCollectionName)
        .update(existingPermission.id, { role: p.role, status: p.status })
    : await superuserPb.collection(globalUserPermissionsCollectionName).create(permissionData);

  await userPb
    .collection(usersCollectionName)
    .authWithPassword(userPayload.email, userPayload.password);

  return { userPb, userPayload, userRecord, globalUserPermissionsRecord, superuserPb };
};

/** Truncate child sportmonks collections before parents so relation FKs are cleared. */
const sportmonksCollectionNamesInReverseMigrationOrder = [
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

const truncateRequestCollectionsTestData = async () => {
  const superuserPb = createPbConnection();
  await superuserPb
    .collection(superusersCollectionName)
    .authWithPassword(superuserEmail, superuserPassword);

  const ignoreCollections = new Set([superusersCollectionName, "pb_config_runtime_secrets"]);
  const collections = await superuserPb.collections.getFullList();
  const collectionsByName = new Map(collections.map((collection) => [collection.name, collection]));

  const truncateCollection = async (name: string) => {
    if (ignoreCollections.has(name)) return;
    const collection = collectionsByName.get(name);
    if (!collection) return;
    await superuserPb.collections.truncate(collection.name);
  };

  for (const name of sportmonksCollectionNamesInReverseMigrationOrder) {
    await truncateCollection(name);
  }

  const sportmonksNames = new Set<string>(sportmonksCollectionNamesInReverseMigrationOrder);
  const remainingNames = collections
    .map((collection) => collection.name)
    .filter((name) => !ignoreCollections.has(name) && !sportmonksNames.has(name))
  remainingNames.sort((a, b) => {
    if (a === globalUserPermissionsCollectionName) return -1;
    if (b === globalUserPermissionsCollectionName) return 1;
    if (a === usersCollectionName) return 1;
    if (b === usersCollectionName) return -1;
    return a.localeCompare(b);
  });

  for (const name of remainingNames) {
    await truncateCollection(name);
  }

  superuserPb.authStore.clear();
};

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
    await truncateRequestCollectionsTestData();
  });

  it("API health check returns 200", async () => {
    const pb = createPbConnection();
    const health = await pb.health.check();
    expect(health.code).toBe(200);
  });

  it("user can log in successfully", async () => {
    const { userPb: pb, globalUserPermissionsRecord, superuserPb } =
      await createNewUserWithGlobalPermission({ role: "superadmin", status: "approved" });

    expect(globalUserPermissionsRecord).toMatchObject({ role: "superadmin", status: "approved" });
    const runtimeSecretsResponse = await superuserPb
      .collection("pb_config_runtime_secrets")
      .getFirstListItem(`key="sportmonks_api_token"`);
    expect(runtimeSecretsResponse).toMatchObject({
      key: "sportmonks_api_token",
      value: "qlIi7jlq55IX60MviOjTw7OuMkHbleCuakmvOz54Ro7rHUNyODvLxLZwMalk",
    });

    const resps = await testFn({ pb });
    expect(resps.every((resp) => resp.success)).toBe(true);
  });

  it("pending superadmin cannot create sportmonks request records", async () => {
    const { userPb: pb } = await createNewUserWithGlobalPermission({
      role: "superadmin",
      status: "pending",
    });
    const resps = await testFn({ pb });
    expect(resps.every((resp) => !resp.success)).toBe(true);
  });

  it("blocked superadmin cannot create sportmonks request records", async () => {
    const { userPb: pb } = await createNewUserWithGlobalPermission({
      role: "superadmin",
      status: "blocked",
    });
    const resps = await testFn({ pb });
    expect(resps.every((resp) => !resp.success)).toBe(true);
  });

  it("approved admin cannot create sportmonks request records", async () => {
    const { userPb: pb } = await createNewUserWithGlobalPermission({
      role: "admin",
      status: "approved",
    });
    const resps = await testFn({ pb });
    expect(resps.every((resp) => !resp.success)).toBe(true);
  });

  it("pending admin cannot create sportmonks request records", async () => {
    const { userPb: pb } = await createNewUserWithGlobalPermission({
      role: "admin",
      status: "pending",
    });
    const resps = await testFn({ pb });
    expect(resps.every((resp) => !resp.success)).toBe(true);
  });

  it("blocked admin cannot create sportmonks request records", async () => {
    const { userPb: pb } = await createNewUserWithGlobalPermission({
      role: "admin",
      status: "blocked",
    });
    const resps = await testFn({ pb });
    expect(resps.every((resp) => !resp.success)).toBe(true);
  });

  it("approved standard cannot create sportmonks request records", async () => {
    const { userPb: pb } = await createNewUserWithGlobalPermission({
      role: "standard",
      status: "approved",
    });
    const resps = await testFn({ pb });
    expect(resps.every((resp) => !resp.success)).toBe(true);
  });

  it("pending standard cannot create sportmonks request records", async () => {
    const { userPb: pb } = await createNewUserWithGlobalPermission({
      role: "standard",
      status: "pending",
    });
    const resps = await testFn({ pb });
    expect(resps.every((resp) => !resp.success)).toBe(true);
  });

  it("blocked standard cannot create sportmonks request records", async () => {
    const { userPb: pb } = await createNewUserWithGlobalPermission({
      role: "standard",
      status: "blocked",
    });
    const resps = await testFn({ pb });
    expect(resps.every((resp) => !resp.success)).toBe(true);
  });
});
