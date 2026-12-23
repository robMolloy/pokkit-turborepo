import {
  getPbFilePath,
  getPbServeUrl,
  getPokkitDbSecretsFilePath,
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

const sportmonksRequestCollectionNames = [
  "sportmonks_leagues_requests",
  "sportmonks_fixtures_by_season_id_requests",
  "sportmonks_seasons_requests",
  "sportmonks_match_details_by_fixture_id_requests",
  "sportmonks_match_details_watcher_requests_by_fixture_id",
  "sportmonks_match_details_by_date_range_requests",
  "sportmonks_teams_by_season_id_requests",
  "sportmonks_standings_requests",
];

describe("request-collections-tests", () => {
  beforeAll(async () => {
    await killPbInstance({ pbPortNumber });

    fse.removeSync(pbDirPath);
    fse.copySync(sourceTestBuildDirPath, pbDirPath);
    fse.ensureDirSync(`${pbDirPath}/pb_config`);
    fse.writeJsonSync(getPokkitDbSecretsFilePath({ pbDirPath }), {
      sportmonks_api_token: "test-token",
    });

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
      ignoreCollections: [superusersCollectionName, "pb_config_runtime_secrets"],
    });
  });

  it("API health check returns 200", async () => {
    const pb = new PocketBase(pbServeUrl);
    const health = await pb.health.check();
    expect(health.code).toBe(200);
  });

  it("pending global superadmin user cannot create sportmonks request records", async () => {
    const bootstrapPb = new PocketBase(pbServeUrl);
    await bootstrapPb.collection("users").create({
      email: "bootstrap-pending-superadmin@example.com",
      password: "bootstrap-pending-superadmin@example.com",
      passwordConfirm: "bootstrap-pending-superadmin@example.com",
    });

    const subjectPb = new PocketBase(pbServeUrl);
    const subjectRecord = await subjectPb.collection("users").create({
      email: "pending-superadmin@example.com",
      password: "pending-superadmin@example.com",
      passwordConfirm: "pending-superadmin@example.com",
    });

    const superuserPb = new PocketBase(pbServeUrl);
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create({
      userId: subjectRecord.id,
      role: "superadmin",
      status: "pending",
    });

    await subjectPb.collection("users").authWithPassword(
      "pending-superadmin@example.com",
      "pending-superadmin@example.com",
    );

    for (const collectionName of sportmonksRequestCollectionNames) {
      await expect(subjectPb.collection(collectionName).create({})).rejects.toThrow();
    }
  });

  it("blocked global superadmin user cannot create sportmonks request records", async () => {
    const bootstrapPb = new PocketBase(pbServeUrl);
    await bootstrapPb.collection("users").create({
      email: "bootstrap-blocked-superadmin@example.com",
      password: "bootstrap-blocked-superadmin@example.com",
      passwordConfirm: "bootstrap-blocked-superadmin@example.com",
    });

    const subjectPb = new PocketBase(pbServeUrl);
    const subjectRecord = await subjectPb.collection("users").create({
      email: "blocked-superadmin@example.com",
      password: "blocked-superadmin@example.com",
      passwordConfirm: "blocked-superadmin@example.com",
    });

    const superuserPb = new PocketBase(pbServeUrl);
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create({
      userId: subjectRecord.id,
      role: "superadmin",
      status: "blocked",
    });

    await subjectPb.collection("users").authWithPassword(
      "blocked-superadmin@example.com",
      "blocked-superadmin@example.com",
    );

    for (const collectionName of sportmonksRequestCollectionNames) {
      await expect(subjectPb.collection(collectionName).create({})).rejects.toThrow();
    }
  });

  it("approved global admin user cannot create sportmonks request records", async () => {
    const bootstrapPb = new PocketBase(pbServeUrl);
    await bootstrapPb.collection("users").create({
      email: "bootstrap-approved-admin@example.com",
      password: "bootstrap-approved-admin@example.com",
      passwordConfirm: "bootstrap-approved-admin@example.com",
    });

    const subjectPb = new PocketBase(pbServeUrl);
    const subjectRecord = await subjectPb.collection("users").create({
      email: "approved-admin@example.com",
      password: "approved-admin@example.com",
      passwordConfirm: "approved-admin@example.com",
    });

    const superuserPb = new PocketBase(pbServeUrl);
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create({
      userId: subjectRecord.id,
      role: "admin",
      status: "approved",
    });

    await subjectPb
      .collection("users")
      .authWithPassword("approved-admin@example.com", "approved-admin@example.com");

    for (const collectionName of sportmonksRequestCollectionNames) {
      await expect(subjectPb.collection(collectionName).create({})).rejects.toThrow();
    }
  });

  it("pending global admin user cannot create sportmonks request records", async () => {
    const bootstrapPb = new PocketBase(pbServeUrl);
    await bootstrapPb.collection("users").create({
      email: "bootstrap-pending-admin@example.com",
      password: "bootstrap-pending-admin@example.com",
      passwordConfirm: "bootstrap-pending-admin@example.com",
    });

    const subjectPb = new PocketBase(pbServeUrl);
    const subjectRecord = await subjectPb.collection("users").create({
      email: "pending-admin@example.com",
      password: "pending-admin@example.com",
      passwordConfirm: "pending-admin@example.com",
    });

    const superuserPb = new PocketBase(pbServeUrl);
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create({
      userId: subjectRecord.id,
      role: "admin",
      status: "pending",
    });

    await subjectPb
      .collection("users")
      .authWithPassword("pending-admin@example.com", "pending-admin@example.com");

    for (const collectionName of sportmonksRequestCollectionNames) {
      await expect(subjectPb.collection(collectionName).create({})).rejects.toThrow();
    }
  });

  it("blocked global admin user cannot create sportmonks request records", async () => {
    const bootstrapPb = new PocketBase(pbServeUrl);
    await bootstrapPb.collection("users").create({
      email: "bootstrap-blocked-admin@example.com",
      password: "bootstrap-blocked-admin@example.com",
      passwordConfirm: "bootstrap-blocked-admin@example.com",
    });

    const subjectPb = new PocketBase(pbServeUrl);
    const subjectRecord = await subjectPb.collection("users").create({
      email: "blocked-admin@example.com",
      password: "blocked-admin@example.com",
      passwordConfirm: "blocked-admin@example.com",
    });

    const superuserPb = new PocketBase(pbServeUrl);
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create({
      userId: subjectRecord.id,
      role: "admin",
      status: "blocked",
    });

    await subjectPb
      .collection("users")
      .authWithPassword("blocked-admin@example.com", "blocked-admin@example.com");

    for (const collectionName of sportmonksRequestCollectionNames) {
      await expect(subjectPb.collection(collectionName).create({})).rejects.toThrow();
    }
  });

  it("approved global standard user cannot create sportmonks request records", async () => {
    const bootstrapPb = new PocketBase(pbServeUrl);
    await bootstrapPb.collection("users").create({
      email: "bootstrap-approved-standard@example.com",
      password: "bootstrap-approved-standard@example.com",
      passwordConfirm: "bootstrap-approved-standard@example.com",
    });

    const subjectPb = new PocketBase(pbServeUrl);
    const subjectRecord = await subjectPb.collection("users").create({
      email: "approved-standard@example.com",
      password: "approved-standard@example.com",
      passwordConfirm: "approved-standard@example.com",
    });

    const superuserPb = new PocketBase(pbServeUrl);
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create({
      userId: subjectRecord.id,
      role: "standard",
      status: "approved",
    });

    await subjectPb
      .collection("users")
      .authWithPassword("approved-standard@example.com", "approved-standard@example.com");

    for (const collectionName of sportmonksRequestCollectionNames) {
      await expect(subjectPb.collection(collectionName).create({})).rejects.toThrow();
    }
  });

  it("pending global standard user cannot create sportmonks request records", async () => {
    const bootstrapPb = new PocketBase(pbServeUrl);
    await bootstrapPb.collection("users").create({
      email: "bootstrap-pending-standard@example.com",
      password: "bootstrap-pending-standard@example.com",
      passwordConfirm: "bootstrap-pending-standard@example.com",
    });

    const subjectPb = new PocketBase(pbServeUrl);
    const subjectRecord = await subjectPb.collection("users").create({
      email: "pending-standard@example.com",
      password: "pending-standard@example.com",
      passwordConfirm: "pending-standard@example.com",
    });

    const superuserPb = new PocketBase(pbServeUrl);
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create({
      userId: subjectRecord.id,
      role: "standard",
      status: "pending",
    });

    await subjectPb
      .collection("users")
      .authWithPassword("pending-standard@example.com", "pending-standard@example.com");

    for (const collectionName of sportmonksRequestCollectionNames) {
      await expect(subjectPb.collection(collectionName).create({})).rejects.toThrow();
    }
  });

  it("blocked global standard user cannot create sportmonks request records", async () => {
    const bootstrapPb = new PocketBase(pbServeUrl);
    await bootstrapPb.collection("users").create({
      email: "bootstrap-blocked-standard@example.com",
      password: "bootstrap-blocked-standard@example.com",
      passwordConfirm: "bootstrap-blocked-standard@example.com",
    });

    const subjectPb = new PocketBase(pbServeUrl);
    const subjectRecord = await subjectPb.collection("users").create({
      email: "blocked-standard@example.com",
      password: "blocked-standard@example.com",
      passwordConfirm: "blocked-standard@example.com",
    });

    const superuserPb = new PocketBase(pbServeUrl);
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create({
      userId: subjectRecord.id,
      role: "standard",
      status: "blocked",
    });

    await subjectPb
      .collection("users")
      .authWithPassword("blocked-standard@example.com", "blocked-standard@example.com");

    for (const collectionName of sportmonksRequestCollectionNames) {
      await expect(subjectPb.collection(collectionName).create({})).rejects.toThrow();
    }
  });

  it("unauthenticated user cannot create sportmonks request records", async () => {
    const bootstrapPb = new PocketBase(pbServeUrl);
    await bootstrapPb.collection("users").create({
      email: "bootstrap-unauthenticated@example.com",
      password: "bootstrap-unauthenticated@example.com",
      passwordConfirm: "bootstrap-unauthenticated@example.com",
    });

    const subjectPb = new PocketBase(pbServeUrl);
    const subjectRecord = await subjectPb.collection("users").create({
      email: "unauthenticated@example.com",
      password: "unauthenticated@example.com",
      passwordConfirm: "unauthenticated@example.com",
    });

    const superuserPb = new PocketBase(pbServeUrl);
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    await superuserPb.collection(globalUserPermissionsCollectionName).create({
      userId: subjectRecord.id,
      role: "superadmin",
      status: "approved",
    });

    const guestPb = new PocketBase(pbServeUrl);
    for (const collectionName of sportmonksRequestCollectionNames) {
      await expect(guestPb.collection(collectionName).create({})).rejects.toThrow();
    }
  });

  it("approved global superadmin user can create sportmonks request records", async () => {
    const pb = new PocketBase(pbServeUrl);
    const email = "approved-superadmin@example.com";
    const password = "approved-superadmin@example.com";

    await pb.collection("users").create({ email, password, passwordConfirm: password });
    await pb.collection("users").authWithPassword(email, password);

    for (const collectionName of sportmonksRequestCollectionNames) {
      if (collectionName === "sportmonks_fixtures_by_season_id_requests") {
        const created = await pb.collection(collectionName).create({ sportmonks_seasonId: 1 });
        expect(created.id).toBeTruthy();
        continue;
      }
      if (collectionName === "sportmonks_teams_by_season_id_requests") {
        const created = await pb.collection(collectionName).create({ sportmonks_seasonId: 1 });
        expect(created.id).toBeTruthy();
        continue;
      }
      if (collectionName === "sportmonks_match_details_by_fixture_id_requests") {
        const created = await pb.collection(collectionName).create({ sportmonks_fixtureId: 1 });
        expect(created.id).toBeTruthy();
        continue;
      }
      if (collectionName === "sportmonks_match_details_watcher_requests_by_fixture_id") {
        const created = await pb.collection(collectionName).create({ sportmonks_fixtureId: 1 });
        expect(created.id).toBeTruthy();
        continue;
      }
      if (collectionName === "sportmonks_match_details_by_date_range_requests") {
        const created = await pb.collection(collectionName).create({
          starting_at: "2020-01-01",
          ending_at: "2020-01-31",
        });
        expect(created.id).toBeTruthy();
        continue;
      }
      const created = await pb.collection(collectionName).create({});
      expect(created.id).toBeTruthy();
    }
  });
});