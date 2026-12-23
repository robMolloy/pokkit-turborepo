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

const pbConfigRuntimeSecretsCollectionName = "pb_config_runtime_secrets";
const sportmonksApiTokenSecretKey = "sportmonks_api_token";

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
type TSportmonksRequestCollectionName = (typeof sportmonksRequestCollectionNames)[number];
const sportmonksRequestCollectionPayloadsIndexedOnCollectionNames = {
  sportmonks_leagues_requests: {},
  sportmonks_fixtures_by_season_id_requests: { sportmonks_seasonId: 1 },
  sportmonks_seasons_requests: {},
  sportmonks_match_details_by_fixture_id_requests: { sportmonks_fixtureId: 1 },
  sportmonks_match_details_watcher_requests_by_fixture_id: { sportmonks_fixtureId: 1 },
  sportmonks_match_details_by_date_range_requests: {
    starting_at: "2026-01-01",
    ending_at: "2026-01-02",
  },
  sportmonks_teams_by_season_id_requests: { sportmonks_seasonId: 1 },
  sportmonks_standings_requests: {},
} as const satisfies Record<TSportmonksRequestCollectionName, unknown>;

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
    const superuserPb = new PocketBase(pbServeUrl);
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    for (const collectionName of [...sportmonksCollectionNamesInMigrationFileNameOrder].reverse()) {
      await superuserPb.collections.truncate(collectionName);
    }

    await truncatePbCollections({
      pbPortNumber,
      superuserEmail,
      superuserPassword,
      ignoreCollections: [
        superusersCollectionName,
        usersCollectionName,
        globalUserPermissionsCollectionName,
        ...sportmonksCollectionNamesInMigrationFileNameOrder,
      ],
    });

    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(pbConfigRuntimeSecretsCollectionName).create({
      key: sportmonksApiTokenSecretKey,
      value: "test-token",
    });
  });

  it("is connection healthy", async () => {
    const pb = new PocketBase(pbServeUrl);
    const isHealthy = await pb.health.check();
    expect(isHealthy.code).toBe(200);
  });

  it("allows create on each collection as approved global superadmin user", async () => {
    const userPayload = await createUserWithRoleAndStatus({
      role: "superadmin",
      status: "approved",
    });
    const userPb = new PocketBase(pbServeUrl);
    await userPb
      .collection(usersCollectionName)
      .authWithPassword(userPayload.email, userPayload.password);

    for (const collectionName of sportmonksRequestCollectionNames) {
      const payload = sportmonksRequestCollectionPayloadsIndexedOnCollectionNames[collectionName];
      const created = await userPb.collection(collectionName).create(payload);
      expect(created.id, collectionName).toBeTruthy();
    }
  });

  it("rejects create on each collection when not logged in", async () => {
    const pb = new PocketBase(pbServeUrl);
    for (const collectionName of sportmonksRequestCollectionNames) {
      const payload = sportmonksRequestCollectionPayloadsIndexedOnCollectionNames[collectionName];
      await expect(pb.collection(collectionName).create(payload), collectionName).rejects.toThrow();
    }
  });

  it("rejects create on each collection as pending global superadmin user", async () => {
    const userPayload = await createUserWithRoleAndStatus({
      role: "superadmin",
      status: "pending",
    });
    const pb = new PocketBase(pbServeUrl);
    await pb
      .collection(usersCollectionName)
      .authWithPassword(userPayload.email, userPayload.password);

    for (const collectionName of sportmonksRequestCollectionNames) {
      const payload = sportmonksRequestCollectionPayloadsIndexedOnCollectionNames[collectionName];
      await expect(pb.collection(collectionName).create(payload), collectionName).rejects.toThrow();
    }
  });

  it("rejects create on each collection as blocked global superadmin user", async () => {
    const userPayload = await createUserWithRoleAndStatus({
      role: "superadmin",
      status: "blocked",
    });
    const pb = new PocketBase(pbServeUrl);
    await pb
      .collection(usersCollectionName)
      .authWithPassword(userPayload.email, userPayload.password);

    for (const collectionName of sportmonksRequestCollectionNames) {
      const payload = sportmonksRequestCollectionPayloadsIndexedOnCollectionNames[collectionName];
      await expect(pb.collection(collectionName).create(payload), collectionName).rejects.toThrow();
    }
  });

  it("rejects create on each collection as pending global admin user", async () => {
    const userPayload = await createUserWithRoleAndStatus({
      role: "admin",
      status: "pending",
    });
    const pb = new PocketBase(pbServeUrl);
    await pb
      .collection(usersCollectionName)
      .authWithPassword(userPayload.email, userPayload.password);

    for (const collectionName of sportmonksRequestCollectionNames) {
      const payload = sportmonksRequestCollectionPayloadsIndexedOnCollectionNames[collectionName];
      await expect(pb.collection(collectionName).create(payload), collectionName).rejects.toThrow();
    }
  });

  it("rejects create on each collection as approved global admin user", async () => {
    const userPayload = await createUserWithRoleAndStatus({
      role: "admin",
      status: "approved",
    });
    const pb = new PocketBase(pbServeUrl);
    await pb
      .collection(usersCollectionName)
      .authWithPassword(userPayload.email, userPayload.password);

    for (const collectionName of sportmonksRequestCollectionNames) {
      const payload = sportmonksRequestCollectionPayloadsIndexedOnCollectionNames[collectionName];
      await expect(pb.collection(collectionName).create(payload), collectionName).rejects.toThrow();
    }
  });

  it("rejects create on each collection as blocked global admin user", async () => {
    const userPayload = await createUserWithRoleAndStatus({
      role: "admin",
      status: "blocked",
    });
    const pb = new PocketBase(pbServeUrl);
    await pb
      .collection(usersCollectionName)
      .authWithPassword(userPayload.email, userPayload.password);

    for (const collectionName of sportmonksRequestCollectionNames) {
      const payload = sportmonksRequestCollectionPayloadsIndexedOnCollectionNames[collectionName];
      await expect(pb.collection(collectionName).create(payload), collectionName).rejects.toThrow();
    }
  });

  it("rejects create on each collection as pending global standard user", async () => {
    const userPayload = await createUserWithRoleAndStatus({
      role: "standard",
      status: "pending",
    });
    const pb = new PocketBase(pbServeUrl);
    await pb
      .collection(usersCollectionName)
      .authWithPassword(userPayload.email, userPayload.password);

    for (const collectionName of sportmonksRequestCollectionNames) {
      const payload = sportmonksRequestCollectionPayloadsIndexedOnCollectionNames[collectionName];
      await expect(pb.collection(collectionName).create(payload), collectionName).rejects.toThrow();
    }
  });

  it("rejects create on each collection as approved global standard user", async () => {
    const userPayload = await createUserWithRoleAndStatus({
      role: "standard",
      status: "approved",
    });
    const pb = new PocketBase(pbServeUrl);
    await pb
      .collection(usersCollectionName)
      .authWithPassword(userPayload.email, userPayload.password);

    for (const collectionName of sportmonksRequestCollectionNames) {
      const payload = sportmonksRequestCollectionPayloadsIndexedOnCollectionNames[collectionName];
      await expect(pb.collection(collectionName).create(payload), collectionName).rejects.toThrow();
    }
  });

  it("rejects create on each collection as blocked global standard user", async () => {
    const userPayload = await createUserWithRoleAndStatus({
      role: "standard",
      status: "blocked",
    });
    const pb = new PocketBase(pbServeUrl);
    await pb
      .collection(usersCollectionName)
      .authWithPassword(userPayload.email, userPayload.password);

    for (const collectionName of sportmonksRequestCollectionNames) {
      const payload = sportmonksRequestCollectionPayloadsIndexedOnCollectionNames[collectionName];
      await expect(pb.collection(collectionName).create(payload), collectionName).rejects.toThrow();
    }
  });
});

const createUserWithRoleAndStatus = async (p: {
  role: TGlobalUserPermissionsRole;
  status: TGlobalUserPermissionsStatus;
}) => {
  const superuserPb = new PocketBase(pbServeUrl);
  await superuserPb
    .collection(superusersCollectionName)
    .authWithPassword(superuserEmail, superuserPassword);

  const elevatedUserPayload = userPayloadBuilder.forCreateRandomData();
  const elevatedUserRecord = await superuserPb
    .collection(usersCollectionName)
    .create(elevatedUserPayload);
  const globalUserPermissionsPayload = globalUserPermissionsPayloadBuilder.forCreateData({
    userId: elevatedUserRecord.id,
    role: p.role,
    status: p.status,
  });
  try {
    await superuserPb
      .collection(globalUserPermissionsCollectionName)
      .create(globalUserPermissionsPayload);
  } catch {
    const existingGlobalUserPermissions = await superuserPb
      .collection(globalUserPermissionsCollectionName)
      .getFirstListItem(`userId="${elevatedUserRecord.id}"`);
    await superuserPb
      .collection(globalUserPermissionsCollectionName)
      .update(existingGlobalUserPermissions.id, {
        role: p.role,
        status: p.status,
      });
  }
  return elevatedUserPayload;
};
