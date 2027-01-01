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

const testContext = testsContext.requestCollectionsUpdateTests;
const testSuiteName = testContext.name;

const pbPortNumber = testContext.portNumber;
const pbDirPath = `./.test-environments/_sandboxes/${testSuiteName}`;
const logFilePath = `./.test-environments/_logs/${testSuiteName}`;
const pbFilePath = getPbFilePath({ pbDirPath });
const pbServeUrl = getPbServeUrl({ pbPortNumber });

const createPbConnection = () => new PocketBase(pbServeUrl);

/** createPayload seeds records; updatePayload is used for UPDATE actions (updateRule), not collection migrations. */
const sportmonksRequestUpdateActionPayloadsByCollectionName = {
  sportmonks_leagues_requests: { createPayload: {}, updatePayload: {} },
  sportmonks_fixtures_by_season_id_requests: {
    createPayload: { sportmonks_seasonId: 1 },
    updatePayload: { sportmonks_seasonId: 2 },
  },
  sportmonks_seasons_requests: { createPayload: {}, updatePayload: {} },
  sportmonks_match_details_by_fixture_id_requests: {
    createPayload: { sportmonks_fixtureId: 1 },
    updatePayload: { sportmonks_fixtureId: 2 },
  },
  sportmonks_match_details_by_date_range_requests: {
    createPayload: {
      starting_at: "2026-01-01",
      ending_at: "2026-01-01",
      sportmonks_league_id: 1,
    },
    updatePayload: {
      starting_at: "2026-01-02",
      ending_at: "2026-01-02",
      sportmonks_league_id: 2,
    },
  },
  sportmonks_teams_by_season_id_requests: {
    createPayload: { sportmonks_seasonId: 1 },
    updatePayload: { sportmonks_seasonId: 2 },
  },
  sportmonks_standings_requests: {
    createPayload: { sportmonks_seasonId: 1 },
    updatePayload: {},
  },
};

const setupTestFn = async () => {
  const superuserPb = createPbConnection();
  await superuserPb
    .collection(superusersCollectionName)
    .authWithPassword(superuserEmail, superuserPassword);

  const recordIdIndexedOnCollectionName: Record<string, string> = {};
  for (const [collectionName, { createPayload }] of Object.entries(
    sportmonksRequestUpdateActionPayloadsByCollectionName,
  )) {
    const record = await superuserPb.collection(collectionName).create(createPayload);
    recordIdIndexedOnCollectionName[collectionName] = record.id;
  }
  return recordIdIndexedOnCollectionName;
};

const testFn = (p: { pb: PocketBase; recordIdIndexedOnCollectionName: Record<string, string> }) => {
  const resps = Object.entries(sportmonksRequestUpdateActionPayloadsByCollectionName).map(
    async ([collectionName, { updatePayload }]) => {
      const recordId = p.recordIdIndexedOnCollectionName[collectionName]!;
      try {
        const requestResponse = await p.pb
          .collection(collectionName)
          .update(recordId, updatePayload);
        return { success: true, data: requestResponse } as const;
      } catch (error) {
        return { success: false, error } as const;
      }
    },
  );
  return Promise.all(resps);
};

/*
Request collection UPDATE action permissions (updateRule null — auth users cannot update).

first user after login — update actions denied
approved superadmin — update actions denied
pending superadmin — update actions denied
blocked superadmin — update actions denied

approved admin — update actions denied
pending admin — update actions denied
blocked admin — update actions denied

approved standard — update actions denied
pending standard — update actions denied
blocked standard — update actions denied
*/

describe("request-collections update-action tests", () => {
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

  it("first user after login — update actions on request collections are denied", async () => {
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

    const recordIdIndexedOnCollectionName = await setupTestFn();
    const resps = await testFn({ pb, recordIdIndexedOnCollectionName });
    expect(resps.every((resp) => resp.success)).toBe(false);
  });

  it("approved superadmin — update actions on request collections are denied", async () => {
    const approvedSuperadminResp = await createUserWithPermissions({
      status: "approved",
      role: "superadmin",
    });
    const approvedSuperadminPb = createPbConnection();
    await approvedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedSuperadminResp.email, approvedSuperadminResp.password);

    const recordIdIndexedOnCollectionName = await setupTestFn();
    const resps = await testFn({ pb: approvedSuperadminPb, recordIdIndexedOnCollectionName });
    expect(resps.every((resp) => resp.success)).toBe(false);
  });

  it("pending superadmin — update actions on request collections are denied", async () => {
    const pendingSuperadminResp = await createUserWithPermissions({
      status: "pending",
      role: "superadmin",
    });
    const pendingSuperadminPb = createPbConnection();
    await pendingSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(pendingSuperadminResp.email, pendingSuperadminResp.password);

    const recordIdIndexedOnCollectionName = await setupTestFn();
    const resps = await testFn({ pb: pendingSuperadminPb, recordIdIndexedOnCollectionName });
    expect(resps.every((resp) => resp.success)).toBe(false);
  });

  it("blocked superadmin — update actions on request collections are denied", async () => {
    const blockedSuperadminResp = await createUserWithPermissions({
      status: "blocked",
      role: "superadmin",
    });
    const blockedSuperadminPb = createPbConnection();
    await blockedSuperadminPb
      .collection(usersCollectionName)
      .authWithPassword(blockedSuperadminResp.email, blockedSuperadminResp.password);
    const recordIdIndexedOnCollectionName = await setupTestFn();
    const resps = await testFn({ pb: blockedSuperadminPb, recordIdIndexedOnCollectionName });
    expect(resps.every((resp) => resp.success)).toBe(false);
  });

  it("approved admin — update actions on request collections are denied", async () => {
    const approvedAdminResp = await createUserWithPermissions({
      status: "approved",
      role: "admin",
    });
    const approvedAdminPb = createPbConnection();
    await approvedAdminPb
      .collection(usersCollectionName)
      .authWithPassword(approvedAdminResp.email, approvedAdminResp.password);
    const recordIdIndexedOnCollectionName = await setupTestFn();
    const resps = await testFn({ pb: approvedAdminPb, recordIdIndexedOnCollectionName });
    expect(resps.every((resp) => resp.success)).toBe(false);
  });

  it("pending admin — update actions on request collections are denied", async () => {
    const pendingAdminResp = await createUserWithPermissions({
      status: "pending",
      role: "admin",
    });
    const pendingAdminPb = createPbConnection();
    await pendingAdminPb
      .collection(usersCollectionName)
      .authWithPassword(pendingAdminResp.email, pendingAdminResp.password);
    const recordIdIndexedOnCollectionName = await setupTestFn();
    const resps = await testFn({ pb: pendingAdminPb, recordIdIndexedOnCollectionName });
    expect(resps.every((resp) => resp.success)).toBe(false);
  });

  it("blocked admin — update actions on request collections are denied", async () => {
    const blockedAdminResp = await createUserWithPermissions({
      status: "blocked",
      role: "admin",
    });
    const blockedAdminPb = createPbConnection();
    await blockedAdminPb
      .collection(usersCollectionName)
      .authWithPassword(blockedAdminResp.email, blockedAdminResp.password);
    const recordIdIndexedOnCollectionName = await setupTestFn();
    const resps = await testFn({ pb: blockedAdminPb, recordIdIndexedOnCollectionName });
    expect(resps.every((resp) => resp.success)).toBe(false);
  });

  it("approved standard — update actions on request collections are denied", async () => {
    const approvedStandardResp = await createUserWithPermissions({
      status: "approved",
      role: "standard",
    });
    const approvedStandardPb = createPbConnection();
    await approvedStandardPb
      .collection(usersCollectionName)
      .authWithPassword(approvedStandardResp.email, approvedStandardResp.password);
    const recordIdIndexedOnCollectionName = await setupTestFn();
    const resps = await testFn({ pb: approvedStandardPb, recordIdIndexedOnCollectionName });
    expect(resps.every((resp) => resp.success)).toBe(false);
  });

  it("pending standard — update actions on request collections are denied", async () => {
    const pendingStandardResp = await createUserWithPermissions({
      status: "pending",
      role: "standard",
    });
    const pendingStandardPb = createPbConnection();
    await pendingStandardPb
      .collection(usersCollectionName)
      .authWithPassword(pendingStandardResp.email, pendingStandardResp.password);
    const recordIdIndexedOnCollectionName = await setupTestFn();
    const resps = await testFn({ pb: pendingStandardPb, recordIdIndexedOnCollectionName });
    expect(resps.every((resp) => resp.success)).toBe(false);
  });

  it("blocked standard — update actions on request collections are denied", async () => {
    const blockedStandardResp = await createUserWithPermissions({
      status: "blocked",
      role: "standard",
    });
    const blockedStandardPb = createPbConnection();
    await blockedStandardPb
      .collection(usersCollectionName)
      .authWithPassword(blockedStandardResp.email, blockedStandardResp.password);
    const recordIdIndexedOnCollectionName = await setupTestFn();
    const resps = await testFn({ pb: blockedStandardPb, recordIdIndexedOnCollectionName });
    expect(resps.every((resp) => resp.success)).toBe(false);
  });
});