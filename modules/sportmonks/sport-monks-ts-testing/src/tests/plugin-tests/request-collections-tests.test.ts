import { userPayloadBuilder, usersCollectionName } from "@repo/pocketbase-ts-helpers";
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
  type TGlobalUserPermissionsRole,
  type TGlobalUserPermissionsStatus,
} from "@repo/user-permissions-global-pb-ts-helpers";
import fse from "fs-extra";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { PocketBase } from "../../config/pocketbaseConfig";
import { sourceTestBuildDirPath } from "../_testConstants";
import { testsContext } from "../_testsContext";

const createUserWithPermissions = async (p: {
  role: TGlobalUserPermissionsRole;
  status: TGlobalUserPermissionsStatus;
}) => {
  const superuserPb = createPbConnection();
  await superuserPb
    .collection(superusersCollectionName)
    .authWithPassword(superuserEmail, superuserPassword);

  const userPayload = userPayloadBuilder.forCreateRandomData();
  const userResp = await superuserPb.collection(usersCollectionName).create(userPayload);
  await superuserPb.collection(globalUserPermissionsCollectionName).create({
    userId: userResp.id,
    role: p.role,
    status: p.status,
  });
  return userPayload;
};

const testContext = testsContext.requestCollectionsTests;
const testSuiteName = testContext.name;

const pbPortNumber = testContext.portNumber;
const pbDirPath = `./.test-environments/_sandboxes/${testSuiteName}`;
const logFilePath = `./.test-environments/_logs/${testSuiteName}`;
const pbFilePath = getPbFilePath({ pbDirPath });
const pbServeUrl = getPbServeUrl({ pbPortNumber });

const createPbConnection = () => new PocketBase(pbServeUrl);

/** Payloads for CREATE record actions on each Sport Monks *requests* collection (createRule), not collection migrations. */
const sportmonksRequestCreateActionPayloadsByCollectionName = {
  sportmonks_leagues_requests: {},
  sportmonks_fixtures_by_season_id_requests: { sportmonks_seasonId: 1 },
  sportmonks_seasons_requests: {},
  sportmonks_match_details_by_fixture_id_requests: { sportmonks_fixtureId: 1 },
  sportmonks_match_details_by_date_range_requests: {
    starting_at: "2026-01-01",
    ending_at: "2026-01-01",
    sportmonks_league_id: 1,
  },
  sportmonks_teams_by_season_id_requests: { sportmonks_seasonId: 1 },
  sportmonks_standings_requests: {},
} as const;

const runCreateActionsOnAllSportmonksRequestCollections = (p: { pb: PocketBase }) => {
  const createActionResults = Object.entries(sportmonksRequestCreateActionPayloadsByCollectionName).map(
    async ([collectionName, payload]) => {
      try {
        const requestResponse = await p.pb.collection(collectionName).create(payload);
        return { createActionSucceeded: true, data: requestResponse } as const;
      } catch (error) {
        return { createActionSucceeded: false, error } as const;
      }
    },
  );
  return Promise.all(createActionResults);
};

/*
Request collection CREATE action permissions (globalUserPermissions × createRule).

approved superadmin — create actions allowed
unapproved superadmin — create actions denied
blocked superadmin — create actions denied

approved admin — create actions denied
unapproved admin — create actions denied
blocked admin — create actions denied

approved standard — create actions denied
unapproved standard — create actions denied
blocked standard — create actions denied
*/

describe("request-collections create-action tests", () => {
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
      value: process.env.VITE_SPORTMONKS_API_TOKEN,
    });
  });

  afterAll(async () => {
    killPbInstance({ pbPortNumber });
    await fse.remove(pbDirPath);
  });

  beforeEach(async () => {});

  it("API health check returns 200", async () => {
    const pb = createPbConnection();
    const health = await pb.health.check();
    expect(health.code).toBe(200);
  });

  it("first user after login — create actions on all request collections succeed", async () => {
    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const userPayload = userPayloadBuilder.forCreateRandomData();
    const pb = createPbConnection();
    await pb.collection(usersCollectionName).create(userPayload);
    await pb
      .collection(usersCollectionName)
      .authWithPassword(userPayload.email, userPayload.password);

    const createActionResults = await runCreateActionsOnAllSportmonksRequestCollections({ pb });
    expect(createActionResults.every((result) => result.createActionSucceeded)).toBe(true);
  });

  it("pending superadmin — create actions on request collections are denied", async () => {
    const pendingSuperadminResp = await createUserWithPermissions({
      status: "pending",
      role: "superadmin",
    });
    const pendingSuperadminPb = createPbConnection();
    await pendingSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(pendingSuperadminResp.email, pendingSuperadminResp.password);

    const createActionResults = await runCreateActionsOnAllSportmonksRequestCollections({
      pb: pendingSuperadminPb,
    });
    expect(createActionResults.every((result) => result.createActionSucceeded)).toBe(false);
  });

  it("blocked superadmin — create actions on request collections are denied", async () => {
    const blockedSuperadminResp = await createUserWithPermissions({
      status: "blocked",
      role: "superadmin",
    });
    const blockedSuperadminPb = createPbConnection();
    await blockedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(blockedSuperadminResp.email, blockedSuperadminResp.password);
    const createActionResults = await runCreateActionsOnAllSportmonksRequestCollections({
      pb: blockedSuperadminPb,
    });
    expect(createActionResults.every((result) => result.createActionSucceeded)).toBe(false);
  });

  it("approved admin — create actions on request collections are denied", async () => {
    const approvedAdminResp = await createUserWithPermissions({
      status: "approved",
      role: "admin",
    });
    const approvedAdminPb = createPbConnection();
    await approvedAdminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedAdminResp.email, approvedAdminResp.password);
    const createActionResults = await runCreateActionsOnAllSportmonksRequestCollections({
      pb: approvedAdminPb,
    });
    expect(createActionResults.every((result) => result.createActionSucceeded)).toBe(false);
  });

  it("pending admin — create actions on request collections are denied", async () => {
    const pendingAdminResp = await createUserWithPermissions({
      status: "pending",
      role: "admin",
    });
    const pendingAdminPb = createPbConnection();
    await pendingAdminPb
      .collection(usersCollectionName)
      .authWithPassword(pendingAdminResp.email, pendingAdminResp.password);
    const createActionResults = await runCreateActionsOnAllSportmonksRequestCollections({
      pb: pendingAdminPb,
    });
    expect(createActionResults.every((result) => result.createActionSucceeded)).toBe(false);
  });

  it("blocked admin — create actions on request collections are denied", async () => {
    const blockedAdminResp = await createUserWithPermissions({
      status: "blocked",
      role: "admin",
    });
    const blockedAdminPb = createPbConnection();
    await blockedAdminPb
      .collection(usersCollectionName)
      .authWithPassword(blockedAdminResp.email, blockedAdminResp.password);
    const createActionResults = await runCreateActionsOnAllSportmonksRequestCollections({
      pb: blockedAdminPb,
    });
    expect(createActionResults.every((result) => result.createActionSucceeded)).toBe(false);
  });

  it("approved standard — create actions on request collections are denied", async () => {
    const approvedStandardResp = await createUserWithPermissions({
      status: "approved",
      role: "standard",
    });
    const approvedStandardPb = createPbConnection();
    await approvedStandardPb
      .collection(usersCollectionName)
      .authWithPassword(approvedStandardResp.email, approvedStandardResp.password);
    const createActionResults = await runCreateActionsOnAllSportmonksRequestCollections({
      pb: approvedStandardPb,
    });
    expect(createActionResults.every((result) => result.createActionSucceeded)).toBe(false);
  });

  it("pending standard — create actions on request collections are denied", async () => {
    const pendingStandardResp = await createUserWithPermissions({
      status: "pending",
      role: "standard",
    });
    const pendingStandardPb = createPbConnection();
    await pendingStandardPb
      .collection(usersCollectionName)
      .authWithPassword(pendingStandardResp.email, pendingStandardResp.password);
    const createActionResults = await runCreateActionsOnAllSportmonksRequestCollections({
      pb: pendingStandardPb,
    });
    expect(createActionResults.every((result) => result.createActionSucceeded)).toBe(false);
  });

  it("blocked standard — create actions on request collections are denied", async () => {
    const blockedStandardResp = await createUserWithPermissions({
      status: "blocked",
      role: "standard",
    });
    const blockedStandardPb = createPbConnection();
    await blockedStandardPb
      .collection(usersCollectionName)
      .authWithPassword(blockedStandardResp.email, blockedStandardResp.password);
    const createActionResults = await runCreateActionsOnAllSportmonksRequestCollections({
      pb: blockedStandardPb,
    });
    expect(createActionResults.every((result) => result.createActionSucceeded)).toBe(false);
  });
});
