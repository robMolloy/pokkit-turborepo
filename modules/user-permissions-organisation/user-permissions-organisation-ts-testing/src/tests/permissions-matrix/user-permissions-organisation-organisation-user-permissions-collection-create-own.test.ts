/** UPP-OUP-CREATE-OWN-*: approved global users may create standard/pending for themselves only when they have no row. */
import {
  getPbFilePath,
  getPbServeUrl,
  killPbInstance,
  servePb,
  truncatePbCollections,
  upsertPbAdminCredentialsFromCli,
} from "@repo/pokkit-testing";
import { superuserEmail, superuserPassword } from "@repo/add-default-superuser-pb-ts-helpers";
import {
  globalUserPermissionsCollectionName,
  globalUserPermissionsPayloadBuilder,
} from "@repo/user-permissions-global-pb-ts-helpers";
import {
  organisationUserPermissionsCollectionName,
  organisationUserPermissionsPayloadBuilder,
  organisationsCollectionName,
  organisationsPayloadBuilder,
} from "@repo/user-permissions-organisation-pb-ts-helpers";
import {
  PocketBase,
  superusersCollectionName,
  userPayloadBuilder,
  usersCollectionName,
} from "@repo/pocketbase-ts-helpers";
import fse from "fs-extra";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { sourceTestBuildDirPath } from "../_testConstants";
import { userPermissionsOrganisationMatrixTestsMetadata } from "./_userPermissionsOrganisationMatrixTestsMetadata";

const testMetadata =
  userPermissionsOrganisationMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionCreateOwn;

const testSuiteName = testMetadata.name;
const pbPortNumber = testMetadata.portNumber;

const pbDirPath = `./.test-environments/_sandboxes/${testSuiteName}`;
const logFilePath = `./.test-environments/_logs/${testSuiteName}`;
const pbFilePath = getPbFilePath({ pbDirPath });
const pbServeUrl = getPbServeUrl({ pbPortNumber });

const createPbConnection = () => new PocketBase(pbServeUrl);

describe(`${testSuiteName} tests`, () => {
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
  }, 30000);

  beforeEach(async () => {
    await truncatePbCollections({
      pbPortNumber,
      superuserEmail,
      superuserPassword,
      ignoreCollections: [superusersCollectionName],
    });
  });

  it("is connection healthy", async () => {
    const pb = createPbConnection();
    const isHealthy = await pb.health.check();
    expect(isHealthy.code).toBe(200);
  });

  it("UPP-OUP-CREATE-OWN-01 — Allow create as approved global superadmin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const approvedGlobalSuperadminUserPb = createPbConnection();
    const approvedGlobalSuperadminUserPayload = userPayloadBuilder.forCreateRandomData();
    const approvedGlobalSuperadminUserRecord = await approvedGlobalSuperadminUserPb
      .collection(usersCollectionName)
      .create(approvedGlobalSuperadminUserPayload);
    await approvedGlobalSuperadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        approvedGlobalSuperadminUserPayload.email,
        approvedGlobalSuperadminUserPayload.password,
      );

    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: approvedGlobalSuperadminUserRecord.id,
        role: "superadmin",
        status: "approved",
      }),
    );

    const ownOrganisationUserPermissionsPayload =
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: approvedGlobalSuperadminUserRecord.id,
        role: "standard",
        status: "pending",
      });

    const created = await approvedGlobalSuperadminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .create(ownOrganisationUserPermissionsPayload);

    expect(created).toMatchObject(ownOrganisationUserPermissionsPayload);
  });

  it("UPP-OUP-CREATE-OWN-02 — Allow create as approved global admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const approvedGlobalAdminUserPb = createPbConnection();
    const approvedGlobalAdminUserPayload = userPayloadBuilder.forCreateRandomData();
    const approvedGlobalAdminUserRecord = await approvedGlobalAdminUserPb
      .collection(usersCollectionName)
      .create(approvedGlobalAdminUserPayload);
    await approvedGlobalAdminUserPb
      .collection(usersCollectionName)
      .authWithPassword(approvedGlobalAdminUserPayload.email, approvedGlobalAdminUserPayload.password);

    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: approvedGlobalAdminUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const ownOrganisationUserPermissionsPayload =
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: approvedGlobalAdminUserRecord.id,
        role: "standard",
        status: "pending",
      });

    const created = await approvedGlobalAdminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .create(ownOrganisationUserPermissionsPayload);

    expect(created).toMatchObject(ownOrganisationUserPermissionsPayload);
  });

  it("UPP-OUP-CREATE-OWN-03 — Allow create as approved global standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const approvedGlobalStandardUserPb = createPbConnection();
    const approvedGlobalStandardUserPayload = userPayloadBuilder.forCreateRandomData();
    const approvedGlobalStandardUserRecord = await approvedGlobalStandardUserPb
      .collection(usersCollectionName)
      .create(approvedGlobalStandardUserPayload);
    await approvedGlobalStandardUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        approvedGlobalStandardUserPayload.email,
        approvedGlobalStandardUserPayload.password,
      );

    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: approvedGlobalStandardUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const ownOrganisationUserPermissionsPayload =
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: approvedGlobalStandardUserRecord.id,
        role: "standard",
        status: "pending",
      });

    const created = await approvedGlobalStandardUserPb
      .collection(organisationUserPermissionsCollectionName)
      .create(ownOrganisationUserPermissionsPayload);

    expect(created).toMatchObject(ownOrganisationUserPermissionsPayload);
  });

  it("UPP-OUP-CREATE-OWN-04 — Reject create as pending global superadmin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const pendingGlobalSuperadminUserPb = createPbConnection();
    const pendingGlobalSuperadminUserPayload = userPayloadBuilder.forCreateRandomData();
    const pendingGlobalSuperadminUserRecord = await pendingGlobalSuperadminUserPb
      .collection(usersCollectionName)
      .create(pendingGlobalSuperadminUserPayload);
    await pendingGlobalSuperadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        pendingGlobalSuperadminUserPayload.email,
        pendingGlobalSuperadminUserPayload.password,
      );

    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: pendingGlobalSuperadminUserRecord.id,
        role: "superadmin",
        status: "pending",
      }),
    );

    await expect(
      pendingGlobalSuperadminUserPb.collection(organisationUserPermissionsCollectionName).create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: organisationRecord.id,
          userId: pendingGlobalSuperadminUserRecord.id,
          role: "standard",
          status: "pending",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-OUP-CREATE-OWN-05 — Reject create as blocked global superadmin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const blockedGlobalSuperadminUserPb = createPbConnection();
    const blockedGlobalSuperadminUserPayload = userPayloadBuilder.forCreateRandomData();
    const blockedGlobalSuperadminUserRecord = await blockedGlobalSuperadminUserPb
      .collection(usersCollectionName)
      .create(blockedGlobalSuperadminUserPayload);
    await blockedGlobalSuperadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        blockedGlobalSuperadminUserPayload.email,
        blockedGlobalSuperadminUserPayload.password,
      );

    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: blockedGlobalSuperadminUserRecord.id,
        role: "superadmin",
        status: "blocked",
      }),
    );

    await expect(
      blockedGlobalSuperadminUserPb.collection(organisationUserPermissionsCollectionName).create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: organisationRecord.id,
          userId: blockedGlobalSuperadminUserRecord.id,
          role: "standard",
          status: "pending",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-OUP-CREATE-OWN-06 — Reject create as pending global admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const pendingGlobalAdminUserPb = createPbConnection();
    const pendingGlobalAdminUserPayload = userPayloadBuilder.forCreateRandomData();
    const pendingGlobalAdminUserRecord = await pendingGlobalAdminUserPb
      .collection(usersCollectionName)
      .create(pendingGlobalAdminUserPayload);
    await pendingGlobalAdminUserPb
      .collection(usersCollectionName)
      .authWithPassword(pendingGlobalAdminUserPayload.email, pendingGlobalAdminUserPayload.password);

    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: pendingGlobalAdminUserRecord.id,
        role: "admin",
        status: "pending",
      }),
    );

    await expect(
      pendingGlobalAdminUserPb.collection(organisationUserPermissionsCollectionName).create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: organisationRecord.id,
          userId: pendingGlobalAdminUserRecord.id,
          role: "standard",
          status: "pending",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-OUP-CREATE-OWN-07 — Reject create as blocked global admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const blockedGlobalAdminUserPb = createPbConnection();
    const blockedGlobalAdminUserPayload = userPayloadBuilder.forCreateRandomData();
    const blockedGlobalAdminUserRecord = await blockedGlobalAdminUserPb
      .collection(usersCollectionName)
      .create(blockedGlobalAdminUserPayload);
    await blockedGlobalAdminUserPb
      .collection(usersCollectionName)
      .authWithPassword(blockedGlobalAdminUserPayload.email, blockedGlobalAdminUserPayload.password);

    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: blockedGlobalAdminUserRecord.id,
        role: "admin",
        status: "blocked",
      }),
    );

    await expect(
      blockedGlobalAdminUserPb.collection(organisationUserPermissionsCollectionName).create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: organisationRecord.id,
          userId: blockedGlobalAdminUserRecord.id,
          role: "standard",
          status: "pending",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-OUP-CREATE-OWN-08 — Reject create as pending global standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const pendingGlobalStandardUserPb = createPbConnection();
    const pendingGlobalStandardUserPayload = userPayloadBuilder.forCreateRandomData();
    const pendingGlobalStandardUserRecord = await pendingGlobalStandardUserPb
      .collection(usersCollectionName)
      .create(pendingGlobalStandardUserPayload);
    await pendingGlobalStandardUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        pendingGlobalStandardUserPayload.email,
        pendingGlobalStandardUserPayload.password,
      );

    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: pendingGlobalStandardUserRecord.id,
        role: "standard",
        status: "pending",
      }),
    );

    await expect(
      pendingGlobalStandardUserPb.collection(organisationUserPermissionsCollectionName).create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: organisationRecord.id,
          userId: pendingGlobalStandardUserRecord.id,
          role: "standard",
          status: "pending",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-OUP-CREATE-OWN-09 — Reject create as blocked global standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const organisationRecord = await superuserPb
      .collection(organisationsCollectionName)
      .create(organisationsPayloadBuilder.forCreateRandomData());

    const blockedGlobalStandardUserPb = createPbConnection();
    const blockedGlobalStandardUserPayload = userPayloadBuilder.forCreateRandomData();
    const blockedGlobalStandardUserRecord = await blockedGlobalStandardUserPb
      .collection(usersCollectionName)
      .create(blockedGlobalStandardUserPayload);
    await blockedGlobalStandardUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        blockedGlobalStandardUserPayload.email,
        blockedGlobalStandardUserPayload.password,
      );

    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: blockedGlobalStandardUserRecord.id,
        role: "standard",
        status: "blocked",
      }),
    );

    await expect(
      blockedGlobalStandardUserPb.collection(organisationUserPermissionsCollectionName).create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: organisationRecord.id,
          userId: blockedGlobalStandardUserRecord.id,
          role: "standard",
          status: "pending",
        }),
      ),
    ).rejects.toThrow();
  });

  it(
    "UPP-OUP-CREATE-OWN-10 — Reject create for another user as approved global superadmin user",
    async () => {
      const superadminUserPb = createPbConnection();
      const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
      await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
      await superadminUserPb
        .collection(usersCollectionName)
        .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

      const superuserPb = createPbConnection();
      await superuserPb
        .collection(superusersCollectionName)
        .authWithPassword(superuserEmail, superuserPassword);

      const organisationRecord = await superuserPb
        .collection(organisationsCollectionName)
        .create(organisationsPayloadBuilder.forCreateRandomData());

      const approvedGlobalSuperadminUserPb = createPbConnection();
      const approvedGlobalSuperadminUserPayload = userPayloadBuilder.forCreateRandomData();
      const approvedGlobalSuperadminUserRecord = await approvedGlobalSuperadminUserPb
        .collection(usersCollectionName)
        .create(approvedGlobalSuperadminUserPayload);
      await approvedGlobalSuperadminUserPb
        .collection(usersCollectionName)
        .authWithPassword(
          approvedGlobalSuperadminUserPayload.email,
          approvedGlobalSuperadminUserPayload.password,
        );

      await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: approvedGlobalSuperadminUserRecord.id,
        role: "superadmin",
        status: "approved",
      }),
    );

      const otherUserPb = createPbConnection();
      const otherUserPayload = userPayloadBuilder.forCreateRandomData();
      const otherUserRecord = await otherUserPb
        .collection(usersCollectionName)
        .create(otherUserPayload);

      await expect(
        approvedGlobalSuperadminUserPb.collection(organisationUserPermissionsCollectionName).create(
          organisationUserPermissionsPayloadBuilder.forCreateData({
            organisationId: organisationRecord.id,
            userId: otherUserRecord.id,
            role: "standard",
            status: "pending",
          }),
        ),
      ).rejects.toThrow();
    },
  );

  it(
    "UPP-OUP-CREATE-OWN-11 — Reject create with non-standard role or non-pending status as approved global user",
    async () => {
      const superadminUserPb = createPbConnection();
      const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
      await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
      await superadminUserPb
        .collection(usersCollectionName)
        .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

      const superuserPb = createPbConnection();
      await superuserPb
        .collection(superusersCollectionName)
        .authWithPassword(superuserEmail, superuserPassword);

      const organisationRecord = await superuserPb
        .collection(organisationsCollectionName)
        .create(organisationsPayloadBuilder.forCreateRandomData());

      const approvedGlobalStandardUserPb = createPbConnection();
      const approvedGlobalStandardUserPayload = userPayloadBuilder.forCreateRandomData();
      const approvedGlobalStandardUserRecord = await approvedGlobalStandardUserPb
        .collection(usersCollectionName)
        .create(approvedGlobalStandardUserPayload);
      await approvedGlobalStandardUserPb
        .collection(usersCollectionName)
        .authWithPassword(
          approvedGlobalStandardUserPayload.email,
          approvedGlobalStandardUserPayload.password,
        );

      await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: approvedGlobalStandardUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

      await expect(
        approvedGlobalStandardUserPb.collection(organisationUserPermissionsCollectionName).create(
          organisationUserPermissionsPayloadBuilder.forCreateData({
            organisationId: organisationRecord.id,
            userId: approvedGlobalStandardUserRecord.id,
            role: "admin",
            status: "pending",
          }),
        ),
      ).rejects.toThrow();

      await expect(
        approvedGlobalStandardUserPb.collection(organisationUserPermissionsCollectionName).create(
          organisationUserPermissionsPayloadBuilder.forCreateData({
            organisationId: organisationRecord.id,
            userId: approvedGlobalStandardUserRecord.id,
            role: "standard",
            status: "approved",
          }),
        ),
      ).rejects.toThrow();
    },
  );
});