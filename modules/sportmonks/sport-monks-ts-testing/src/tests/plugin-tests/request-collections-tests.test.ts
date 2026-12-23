import {
  getPbFilePath,
  getPbServeUrl,
  killPbInstance,
  servePb,
  superusersCollectionName,
  truncatePbCollections,
  upsertPbAdminCredentialsFromCli,
} from "@repo/pokkit-testing";
import { userPayloadBuilder, usersCollectionName } from "@repo/pocketbase-ts-helpers";
import {
  globalUserPermissionsCollectionName,
  globalUserPermissionsPayloadBuilder,
} from "@repo/user-permissions-global-pb-ts-helpers";
import { superuserEmail, superuserPassword } from "@repo/sport-monks-ts-helpers";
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

const sportmonksRequestCollectionCases = [
  { collectionName: "sportmonks_leagues_requests", createPayload: {} },
  { collectionName: "sportmonks_seasons_requests", createPayload: {} },
  { collectionName: "sportmonks_standings_requests", createPayload: {} },
  {
    collectionName: "sportmonks_fixtures_by_season_id_requests",
    createPayload: { sportmonks_seasonId: 1 },
  },
  {
    collectionName: "sportmonks_teams_by_season_id_requests",
    createPayload: { sportmonks_seasonId: 1 },
  },
  {
    collectionName: "sportmonks_match_details_by_fixture_id_requests",
    createPayload: { sportmonks_fixtureId: 1 },
  },
  {
    collectionName: "sportmonks_match_details_watcher_requests_by_fixture_id",
    createPayload: { sportmonks_fixtureId: 1 },
  },
  {
    collectionName: "sportmonks_match_details_by_date_range_requests",
    createPayload: { starting_at: "2024-01-01 00:00:00.000Z", ending_at: "2024-01-31 00:00:00.000Z" },
  },
] as const;

const pbConfigRuntimeSecretsCollectionName = "pb_config_runtime_secrets";
const sportmonksApiTokenSecretKey = "sportmonks_api_token";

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
    const superuserPb = new PocketBase(pbServeUrl);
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
      ignoreCollections: [superusersCollectionName, ...sportmonksCollectionNamesInReverseMigrationFileNameOrder],
    });

    await superuserPb.collection(pbConfigRuntimeSecretsCollectionName).create({
      key: sportmonksApiTokenSecretKey,
      value: "test-sportmonks-api-token",
    });
  });

  it("API health check returns 200", async () => {
    const pb = new PocketBase(pbServeUrl);
    const health = await pb.health.check();
    expect(health.code).toBe(200);
  });

  describe("sportmonks request collection create by global user permission", () => {
    it("allows create on each request collection as approved global superadmin", async () => {
      const userPb = new PocketBase(pbServeUrl);
      const userPayload = userPayloadBuilder.forCreateRandomData();
      await userPb.collection(usersCollectionName).create(userPayload);
      await userPb
        .collection(usersCollectionName)
        .authWithPassword(userPayload.email, userPayload.password);

      for (const { collectionName, createPayload } of sportmonksRequestCollectionCases) {
        const created = await userPb.collection(collectionName).create({ ...createPayload });
        expect(created.id).toBeTruthy();
      }
    });

    it("rejects create on each request collection as pending global superadmin", async () => {
      const bootstrapPb = new PocketBase(pbServeUrl);
      await bootstrapPb.collection(usersCollectionName).create(userPayloadBuilder.forCreateRandomData());

      const userPb = new PocketBase(pbServeUrl);
      const userPayload = userPayloadBuilder.forCreateRandomData();
      const userRecord = await userPb.collection(usersCollectionName).create(userPayload);

      const superuserPb = new PocketBase(pbServeUrl);
      await superuserPb
        .collection(superusersCollectionName)
        .authWithPassword(superuserEmail, superuserPassword);
      await superuserPb.collection(globalUserPermissionsCollectionName).create(
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: userRecord.id,
          role: "superadmin",
          status: "pending",
        }),
      );

      await userPb
        .collection(usersCollectionName)
        .authWithPassword(userPayload.email, userPayload.password);

      for (const { collectionName, createPayload } of sportmonksRequestCollectionCases) {
        await expect(userPb.collection(collectionName).create({ ...createPayload })).rejects.toThrow();
      }
    });

    it("rejects create on each request collection as blocked global superadmin", async () => {
      const bootstrapPb = new PocketBase(pbServeUrl);
      await bootstrapPb.collection(usersCollectionName).create(userPayloadBuilder.forCreateRandomData());

      const userPb = new PocketBase(pbServeUrl);
      const userPayload = userPayloadBuilder.forCreateRandomData();
      const userRecord = await userPb.collection(usersCollectionName).create(userPayload);

      const superuserPb = new PocketBase(pbServeUrl);
      await superuserPb
        .collection(superusersCollectionName)
        .authWithPassword(superuserEmail, superuserPassword);
      await superuserPb.collection(globalUserPermissionsCollectionName).create(
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: userRecord.id,
          role: "superadmin",
          status: "blocked",
        }),
      );

      await userPb
        .collection(usersCollectionName)
        .authWithPassword(userPayload.email, userPayload.password);

      for (const { collectionName, createPayload } of sportmonksRequestCollectionCases) {
        await expect(userPb.collection(collectionName).create({ ...createPayload })).rejects.toThrow();
      }
    });

    it("rejects create on each request collection as approved global admin", async () => {
      const bootstrapPb = new PocketBase(pbServeUrl);
      await bootstrapPb.collection(usersCollectionName).create(userPayloadBuilder.forCreateRandomData());

      const userPb = new PocketBase(pbServeUrl);
      const userPayload = userPayloadBuilder.forCreateRandomData();
      const userRecord = await userPb.collection(usersCollectionName).create(userPayload);

      const superuserPb = new PocketBase(pbServeUrl);
      await superuserPb
        .collection(superusersCollectionName)
        .authWithPassword(superuserEmail, superuserPassword);
      await superuserPb.collection(globalUserPermissionsCollectionName).create(
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: userRecord.id,
          role: "admin",
          status: "approved",
        }),
      );

      await userPb
        .collection(usersCollectionName)
        .authWithPassword(userPayload.email, userPayload.password);

      for (const { collectionName, createPayload } of sportmonksRequestCollectionCases) {
        await expect(userPb.collection(collectionName).create({ ...createPayload })).rejects.toThrow();
      }
    });

    it("rejects create on each request collection as pending global admin", async () => {
      const bootstrapPb = new PocketBase(pbServeUrl);
      await bootstrapPb.collection(usersCollectionName).create(userPayloadBuilder.forCreateRandomData());

      const userPb = new PocketBase(pbServeUrl);
      const userPayload = userPayloadBuilder.forCreateRandomData();
      const userRecord = await userPb.collection(usersCollectionName).create(userPayload);

      const superuserPb = new PocketBase(pbServeUrl);
      await superuserPb
        .collection(superusersCollectionName)
        .authWithPassword(superuserEmail, superuserPassword);
      await superuserPb.collection(globalUserPermissionsCollectionName).create(
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: userRecord.id,
          role: "admin",
          status: "pending",
        }),
      );

      await userPb
        .collection(usersCollectionName)
        .authWithPassword(userPayload.email, userPayload.password);

      for (const { collectionName, createPayload } of sportmonksRequestCollectionCases) {
        await expect(userPb.collection(collectionName).create({ ...createPayload })).rejects.toThrow();
      }
    });

    it("rejects create on each request collection as blocked global admin", async () => {
      const bootstrapPb = new PocketBase(pbServeUrl);
      await bootstrapPb.collection(usersCollectionName).create(userPayloadBuilder.forCreateRandomData());

      const userPb = new PocketBase(pbServeUrl);
      const userPayload = userPayloadBuilder.forCreateRandomData();
      const userRecord = await userPb.collection(usersCollectionName).create(userPayload);

      const superuserPb = new PocketBase(pbServeUrl);
      await superuserPb
        .collection(superusersCollectionName)
        .authWithPassword(superuserEmail, superuserPassword);
      await superuserPb.collection(globalUserPermissionsCollectionName).create(
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: userRecord.id,
          role: "admin",
          status: "blocked",
        }),
      );

      await userPb
        .collection(usersCollectionName)
        .authWithPassword(userPayload.email, userPayload.password);

      for (const { collectionName, createPayload } of sportmonksRequestCollectionCases) {
        await expect(userPb.collection(collectionName).create({ ...createPayload })).rejects.toThrow();
      }
    });

    it("rejects create on each request collection as approved global standard user", async () => {
      const bootstrapPb = new PocketBase(pbServeUrl);
      await bootstrapPb.collection(usersCollectionName).create(userPayloadBuilder.forCreateRandomData());

      const userPb = new PocketBase(pbServeUrl);
      const userPayload = userPayloadBuilder.forCreateRandomData();
      const userRecord = await userPb.collection(usersCollectionName).create(userPayload);

      const superuserPb = new PocketBase(pbServeUrl);
      await superuserPb
        .collection(superusersCollectionName)
        .authWithPassword(superuserEmail, superuserPassword);
      await superuserPb.collection(globalUserPermissionsCollectionName).create(
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: userRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

      await userPb
        .collection(usersCollectionName)
        .authWithPassword(userPayload.email, userPayload.password);

      for (const { collectionName, createPayload } of sportmonksRequestCollectionCases) {
        await expect(userPb.collection(collectionName).create({ ...createPayload })).rejects.toThrow();
      }
    });

    it("rejects create on each request collection as pending global standard user", async () => {
      const bootstrapPb = new PocketBase(pbServeUrl);
      await bootstrapPb.collection(usersCollectionName).create(userPayloadBuilder.forCreateRandomData());

      const userPb = new PocketBase(pbServeUrl);
      const userPayload = userPayloadBuilder.forCreateRandomData();
      const userRecord = await userPb.collection(usersCollectionName).create(userPayload);

      const superuserPb = new PocketBase(pbServeUrl);
      await superuserPb
        .collection(superusersCollectionName)
        .authWithPassword(superuserEmail, superuserPassword);
      await superuserPb.collection(globalUserPermissionsCollectionName).create(
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: userRecord.id,
          role: "standard",
          status: "pending",
        }),
      );

      await userPb
        .collection(usersCollectionName)
        .authWithPassword(userPayload.email, userPayload.password);

      for (const { collectionName, createPayload } of sportmonksRequestCollectionCases) {
        await expect(userPb.collection(collectionName).create({ ...createPayload })).rejects.toThrow();
      }
    });

    it("rejects create on each request collection as blocked global standard user", async () => {
      const bootstrapPb = new PocketBase(pbServeUrl);
      await bootstrapPb.collection(usersCollectionName).create(userPayloadBuilder.forCreateRandomData());

      const userPb = new PocketBase(pbServeUrl);
      const userPayload = userPayloadBuilder.forCreateRandomData();
      const userRecord = await userPb.collection(usersCollectionName).create(userPayload);

      const superuserPb = new PocketBase(pbServeUrl);
      await superuserPb
        .collection(superusersCollectionName)
        .authWithPassword(superuserEmail, superuserPassword);
      await superuserPb.collection(globalUserPermissionsCollectionName).create(
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: userRecord.id,
          role: "standard",
          status: "blocked",
        }),
      );

      await userPb
        .collection(usersCollectionName)
        .authWithPassword(userPayload.email, userPayload.password);

      for (const { collectionName, createPayload } of sportmonksRequestCollectionCases) {
        await expect(userPb.collection(collectionName).create({ ...createPayload })).rejects.toThrow();
      }
    });

    it("rejects create on each request collection when the user has not logged in", async () => {
      const bootstrapPb = new PocketBase(pbServeUrl);
      await bootstrapPb.collection(usersCollectionName).create(userPayloadBuilder.forCreateRandomData());

      const superuserPb = new PocketBase(pbServeUrl);
      await superuserPb
        .collection(superusersCollectionName)
        .authWithPassword(superuserEmail, superuserPassword);
      const userPayload = userPayloadBuilder.forCreateRandomData();
      await superuserPb.collection(usersCollectionName).create(userPayload);

      const unauthenticatedPb = new PocketBase(pbServeUrl);
      expect(unauthenticatedPb.authStore.isValid).toBe(false);

      for (const { collectionName, createPayload } of sportmonksRequestCollectionCases) {
        await expect(
          unauthenticatedPb.collection(collectionName).create({ ...createPayload }),
        ).rejects.toThrow();
      }
    });
  });
});