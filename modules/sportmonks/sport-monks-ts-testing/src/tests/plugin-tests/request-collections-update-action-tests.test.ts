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

/** Payloads for UPDATE record actions on each Sport Monks *requests* collection (updateRule), not collection migrations. */
const sportmonksRequestUpdateActionPayloadsByCollectionName = {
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

const sportmonksRequestRecordIdsByCollectionName: Record<
  keyof typeof sportmonksRequestUpdateActionPayloadsByCollectionName,
  string
> = {
  sportmonks_leagues_requests: "",
  sportmonks_fixtures_by_season_id_requests: "",
  sportmonks_seasons_requests: "",
  sportmonks_match_details_by_fixture_id_requests: "",
  sportmonks_match_details_by_date_range_requests: "",
  sportmonks_teams_by_season_id_requests: "",
  sportmonks_standings_requests: "",
};

const testFn = (p: { pb: PocketBase }) => {
  const resps = Object.entries(sportmonksRequestUpdateActionPayloadsByCollectionName).map(
    async ([collectionName, payload]) => {
      try {
        const requestResponse = await p.pb
          .collection(collectionName)
          .update(
            sportmonksRequestRecordIdsByCollectionName[
              collectionName as keyof typeof sportmonksRequestUpdateActionPayloadsByCollectionName
            ],
            payload,
          );
        return { success: true, data: requestResponse } as const;
      } catch (error) {
        return { success: false, error } as const;
      }
    },
  );
  return Promise.all(resps);
};

/*
Request collection UPDATE action permissions (globalUserPermissions × updateRule).

approved superadmin — update actions allowed
unapproved superadmin — update actions denied
blocked superadmin — update actions denied

approved admin — update actions denied
unapproved admin — update actions denied
blocked admin — update actions denied

approved standard — update actions denied
unapproved standard — update actions denied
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

    for (const [collectionName, payload] of Object.entries(
      sportmonksRequestUpdateActionPayloadsByCollectionName,
    )) {
      const record = await superuserPb.collection(collectionName).create(payload);
      sportmonksRequestRecordIdsByCollectionName[
        collectionName as keyof typeof sportmonksRequestUpdateActionPayloadsByCollectionName
      ] = record.id;
    }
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

  it("first user after login — update actions on all request collections succeed", async () => {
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

    const resps = await testFn({ pb });
    expect(resps.every((resp) => resp.success)).toBe(true);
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

    const resps = await testFn({ pb: pendingSuperadminPb });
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
    const resps = await testFn({ pb: blockedSuperadminPb });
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
    const resps = await testFn({ pb: approvedAdminPb });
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
    const resps = await testFn({ pb: pendingAdminPb });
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
    const resps = await testFn({ pb: blockedAdminPb });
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
    const resps = await testFn({ pb: approvedStandardPb });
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
    const resps = await testFn({ pb: pendingStandardPb });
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
    const resps = await testFn({ pb: blockedStandardPb });
    expect(resps.every((resp) => resp.success)).toBe(false);
  });
});