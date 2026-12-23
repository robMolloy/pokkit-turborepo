import {
  getPbFilePath,
  getPbServeUrl,
  getPokkitDbSecretsFilePath,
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

const usersCollectionName = "users";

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

const sportmonksRequestCreateBodyByCollectionName: Record<
  (typeof sportmonksRequestCollectionNames)[number],
  Record<string, unknown>
> = {
  sportmonks_leagues_requests: {},
  sportmonks_seasons_requests: {},
  sportmonks_standings_requests: {},
  sportmonks_fixtures_by_season_id_requests: { sportmonks_seasonId: 1 },
  sportmonks_teams_by_season_id_requests: { sportmonks_seasonId: 1 },
  sportmonks_match_details_by_fixture_id_requests: { sportmonks_fixtureId: 1 },
  sportmonks_match_details_watcher_requests_by_fixture_id: { sportmonks_fixtureId: 1 },
  sportmonks_match_details_by_date_range_requests: {
    starting_at: "2020-01-01",
    ending_at: "2020-01-31",
  },
};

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
    const ignoredCollections = new Set([superusersCollectionName, "pb_config_runtime_secrets"]);
    const superuserPb = new PocketBase(pbServeUrl);
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const collectionTruncatePriority = (name: string) => {
      if (name.includes("responses")) return 0;
      if (name.includes("requests")) return 1;
      return 2;
    };
    const collections = (await superuserPb.collections.getFullList()).sort(
      (a, b) => collectionTruncatePriority(a.name) - collectionTruncatePriority(b.name),
    );
    for (let truncatePass = 0; truncatePass < 3; truncatePass += 1) {
      for (const collection of collections) {
        if (ignoredCollections.has(collection.name)) {
          continue;
        }
        try {
          await superuserPb.collections.truncate(collection.name);
        } catch {
          // Cascade relations may require multiple passes.
        }
      }
    }

    superuserPb.authStore.clear();
  });

  it("API health check returns 200", async () => {
    const pb = new PocketBase(pbServeUrl);
    const health = await pb.health.check();
    expect(health.code).toBe(200);
  });

  describe("sportmonks request collection create permissions by global user type", () => {
    it("approved global superadmin user can create records in every sportmonks request collection", async () => {
      const pb = new PocketBase(pbServeUrl);
      const email = "approved-superadmin@example.com";
      const password = "approved-superadmin@example.com";

      await pb.collection(usersCollectionName).create({
        email,
        password,
        passwordConfirm: password,
      });
      await pb.collection(usersCollectionName).authWithPassword(email, password);

      for (const collectionName of sportmonksRequestCollectionNames) {
        const created = await pb
          .collection(collectionName)
          .create(sportmonksRequestCreateBodyByCollectionName[collectionName]);
        expect(created.id).toBeTruthy();
      }
    });

    const globalRoleStatusCases: {
    label: string;
    role: TGlobalUserPermissionsRole;
    status: TGlobalUserPermissionsStatus;
    shouldAllowCreate: boolean;
    authenticateSubject: boolean;
  }[] = [
    {
      label: "pending global superadmin user",
      role: "superadmin",
      status: "pending",
      shouldAllowCreate: false,
      authenticateSubject: true,
    },
    {
      label: "blocked global superadmin user",
      role: "superadmin",
      status: "blocked",
      shouldAllowCreate: false,
      authenticateSubject: true,
    },
    {
      label: "approved global admin user",
      role: "admin",
      status: "approved",
      shouldAllowCreate: false,
      authenticateSubject: true,
    },
    {
      label: "pending global admin user",
      role: "admin",
      status: "pending",
      shouldAllowCreate: false,
      authenticateSubject: true,
    },
    {
      label: "blocked global admin user",
      role: "admin",
      status: "blocked",
      shouldAllowCreate: false,
      authenticateSubject: true,
    },
    {
      label: "approved global standard user",
      role: "standard",
      status: "approved",
      shouldAllowCreate: false,
      authenticateSubject: true,
    },
    {
      label: "pending global standard user",
      role: "standard",
      status: "pending",
      shouldAllowCreate: false,
      authenticateSubject: true,
    },
    {
      label: "blocked global standard user",
      role: "standard",
      status: "blocked",
      shouldAllowCreate: false,
      authenticateSubject: true,
    },
    {
      label: "unauthenticated user",
      role: "superadmin",
      status: "approved",
      shouldAllowCreate: false,
      authenticateSubject: false,
    },
    ];

    for (const testCase of globalRoleStatusCases) {
      const expectation = testCase.shouldAllowCreate ? "can create" : "cannot create";

      it(`${testCase.label} ${expectation} records in sportmonks request collections`, async () => {
      const bootstrapPb = new PocketBase(pbServeUrl);
      const bootstrapEmail = `bootstrap-${testCase.role}-${testCase.status}@example.com`;
      const bootstrapPassword = bootstrapEmail;
      await bootstrapPb.collection(usersCollectionName).create({
        email: bootstrapEmail,
        password: bootstrapPassword,
        passwordConfirm: bootstrapPassword,
      });

      const subjectPb = new PocketBase(pbServeUrl);
      const subjectEmail = `subject-${testCase.role}-${testCase.status}@example.com`;
      const subjectPassword = subjectEmail;
      const subjectRecord = await subjectPb.collection(usersCollectionName).create({
        email: subjectEmail,
        password: subjectPassword,
        passwordConfirm: subjectPassword,
      });

      const superuserPb = new PocketBase(pbServeUrl);
      await superuserPb
        .collection(superusersCollectionName)
        .authWithPassword(superuserEmail, superuserPassword);
      await superuserPb.collection(globalUserPermissionsCollectionName).create({
        userId: subjectRecord.id,
        role: testCase.role,
        status: testCase.status,
      });

      if (testCase.authenticateSubject) {
        await subjectPb.collection(usersCollectionName).authWithPassword(subjectEmail, subjectPassword);
      }

      const actorPb = testCase.authenticateSubject ? subjectPb : new PocketBase(pbServeUrl);

      for (const collectionName of sportmonksRequestCollectionNames) {
        const createPromise = actorPb
          .collection(collectionName)
          .create(sportmonksRequestCreateBodyByCollectionName[collectionName]);

        if (testCase.shouldAllowCreate) {
          const created = await createPromise;
          expect(created.id).toBeTruthy();
        } else {
          await expect(createPromise).rejects.toThrow();
        }
      }
      });
    }
  });
});