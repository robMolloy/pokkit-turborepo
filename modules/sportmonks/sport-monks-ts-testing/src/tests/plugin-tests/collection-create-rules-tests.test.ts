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
  sportmonks_fixtures_by_season_id_requests: {},
  sportmonks_seasons_requests: {},
  sportmonks_match_details_by_fixture_id_requests: { fixtureId: "123" },
  sportmonks_match_details_watcher_requests_by_fixture_id: { fixtureId: "123" },
  sportmonks_match_details_by_date_range_requests: {
    startDate: "2026-01-01",
    endDate: "2026-01-01",
  },
  sportmonks_teams_by_season_id_requests: { seasonId: "123" },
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
    await truncatePbCollections({
      pbPortNumber,
      superuserEmail,
      superuserPassword,
      ignoreCollections: [superusersCollectionName, usersCollectionName],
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
  await superuserPb.collection(globalUserPermissionsCollectionName).create(
    globalUserPermissionsPayloadBuilder.forCreateData({
      userId: elevatedUserRecord.id,
      role: p.role,
      status: p.status,
    }),
  );
  return elevatedUserPayload;
};
