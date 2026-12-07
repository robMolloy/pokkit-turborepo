/** UPP-OUP-LIST-OTHER-*: approved organisation members may list other users' rows in their org; pending/blocked may not. */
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
  type TOrganisationUserPermissionsCreatePayload,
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
  userPermissionsOrganisationMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionList;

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

  it("UPP-OUP-LIST-OTHER-01 — Reject list as pending organisation superadmin user", async () => {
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

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const pendingOrgSuperadminUserPb = createPbConnection();
    const pendingOrgSuperadminUserPayload = userPayloadBuilder.forCreateRandomData();
    const pendingOrgSuperadminUserRecord = await pendingOrgSuperadminUserPb
      .collection(usersCollectionName)
      .create(pendingOrgSuperadminUserPayload);
    await pendingOrgSuperadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        pendingOrgSuperadminUserPayload.email,
        pendingOrgSuperadminUserPayload.password,
      );

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: pendingOrgSuperadminUserRecord.id,
        role: "superadmin",
        status: "pending",
      } as unknown as TOrganisationUserPermissionsCreatePayload),
    );

    const list = await pendingOrgSuperadminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .getFullList();
    expect(
      list.some(
        (row) =>
          row.userId === targetUserRecord.id && row.organisationId === organisationRecord.id,
      ),
    ).toBe(false);
  });

  it("UPP-OUP-LIST-OTHER-02 — Allow list as approved organisation superadmin user", async () => {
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

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const approvedOrgSuperadminUserPb = createPbConnection();
    const approvedOrgSuperadminUserPayload = userPayloadBuilder.forCreateRandomData();
    const approvedOrgSuperadminUserRecord = await approvedOrgSuperadminUserPb
      .collection(usersCollectionName)
      .create(approvedOrgSuperadminUserPayload);
    await approvedOrgSuperadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        approvedOrgSuperadminUserPayload.email,
        approvedOrgSuperadminUserPayload.password,
      );

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: approvedOrgSuperadminUserRecord.id,
        role: "superadmin",
        status: "approved",
      } as unknown as TOrganisationUserPermissionsCreatePayload),
    );

    const list = await approvedOrgSuperadminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .getFullList();
    expect(
      list.some(
        (row) =>
          row.userId === targetUserRecord.id && row.organisationId === organisationRecord.id,
      ),
    ).toBe(true);
  });

  it("UPP-OUP-LIST-OTHER-03 — Reject list as blocked organisation superadmin user", async () => {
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

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const blockedOrgSuperadminUserPb = createPbConnection();
    const blockedOrgSuperadminUserPayload = userPayloadBuilder.forCreateRandomData();
    const blockedOrgSuperadminUserRecord = await blockedOrgSuperadminUserPb
      .collection(usersCollectionName)
      .create(blockedOrgSuperadminUserPayload);
    await blockedOrgSuperadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        blockedOrgSuperadminUserPayload.email,
        blockedOrgSuperadminUserPayload.password,
      );

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: blockedOrgSuperadminUserRecord.id,
        role: "superadmin",
        status: "blocked",
      } as unknown as TOrganisationUserPermissionsCreatePayload),
    );

    const list = await blockedOrgSuperadminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .getFullList();
    expect(
      list.some(
        (row) =>
          row.userId === targetUserRecord.id && row.organisationId === organisationRecord.id,
      ),
    ).toBe(false);
  });

  it("UPP-OUP-LIST-OTHER-04 — Reject list as pending organisation admin user", async () => {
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

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const pendingOrgAdminUserPb = createPbConnection();
    const pendingOrgAdminUserPayload = userPayloadBuilder.forCreateRandomData();
    const pendingOrgAdminUserRecord = await pendingOrgAdminUserPb
      .collection(usersCollectionName)
      .create(pendingOrgAdminUserPayload);
    await pendingOrgAdminUserPb
      .collection(usersCollectionName)
      .authWithPassword(pendingOrgAdminUserPayload.email, pendingOrgAdminUserPayload.password);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: pendingOrgAdminUserRecord.id,
        role: "admin",
        status: "pending",
      }),
    );

    const list = await pendingOrgAdminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .getFullList();
    expect(
      list.some(
        (row) =>
          row.userId === targetUserRecord.id && row.organisationId === organisationRecord.id,
      ),
    ).toBe(false);
  });

  it("UPP-OUP-LIST-OTHER-05 — Allow list as approved organisation admin user", async () => {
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

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const approvedOrgAdminUserPb = createPbConnection();
    const approvedOrgAdminUserPayload = userPayloadBuilder.forCreateRandomData();
    const approvedOrgAdminUserRecord = await approvedOrgAdminUserPb
      .collection(usersCollectionName)
      .create(approvedOrgAdminUserPayload);
    await approvedOrgAdminUserPb
      .collection(usersCollectionName)
      .authWithPassword(approvedOrgAdminUserPayload.email, approvedOrgAdminUserPayload.password);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: approvedOrgAdminUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const list = await approvedOrgAdminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .getFullList();
    expect(
      list.some(
        (row) =>
          row.userId === targetUserRecord.id && row.organisationId === organisationRecord.id,
      ),
    ).toBe(true);
  });

  it("UPP-OUP-LIST-OTHER-06 — Reject list as blocked organisation admin user", async () => {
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

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const blockedOrgAdminUserPb = createPbConnection();
    const blockedOrgAdminUserPayload = userPayloadBuilder.forCreateRandomData();
    const blockedOrgAdminUserRecord = await blockedOrgAdminUserPb
      .collection(usersCollectionName)
      .create(blockedOrgAdminUserPayload);
    await blockedOrgAdminUserPb
      .collection(usersCollectionName)
      .authWithPassword(blockedOrgAdminUserPayload.email, blockedOrgAdminUserPayload.password);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: blockedOrgAdminUserRecord.id,
        role: "admin",
        status: "blocked",
      }),
    );

    const list = await blockedOrgAdminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .getFullList();
    expect(
      list.some(
        (row) =>
          row.userId === targetUserRecord.id && row.organisationId === organisationRecord.id,
      ),
    ).toBe(false);
  });

  it("UPP-OUP-LIST-OTHER-07 — Reject list as pending organisation standard user", async () => {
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

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const pendingOrgStandardUserPb = createPbConnection();
    const pendingOrgStandardUserPayload = userPayloadBuilder.forCreateRandomData();
    const pendingOrgStandardUserRecord = await pendingOrgStandardUserPb
      .collection(usersCollectionName)
      .create(pendingOrgStandardUserPayload);
    await pendingOrgStandardUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        pendingOrgStandardUserPayload.email,
        pendingOrgStandardUserPayload.password,
      );

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: pendingOrgStandardUserRecord.id,
        role: "standard",
        status: "pending",
      }),
    );

    const list = await pendingOrgStandardUserPb
      .collection(organisationUserPermissionsCollectionName)
      .getFullList();
    expect(
      list.some(
        (row) =>
          row.userId === targetUserRecord.id && row.organisationId === organisationRecord.id,
      ),
    ).toBe(false);
  });

  it("UPP-OUP-LIST-OTHER-08 — Allow list as approved organisation standard user", async () => {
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

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const approvedOrgStandardUserPb = createPbConnection();
    const approvedOrgStandardUserPayload = userPayloadBuilder.forCreateRandomData();
    const approvedOrgStandardUserRecord = await approvedOrgStandardUserPb
      .collection(usersCollectionName)
      .create(approvedOrgStandardUserPayload);
    await approvedOrgStandardUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        approvedOrgStandardUserPayload.email,
        approvedOrgStandardUserPayload.password,
      );

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: approvedOrgStandardUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    const list = await approvedOrgStandardUserPb
      .collection(organisationUserPermissionsCollectionName)
      .getFullList();
    expect(
      list.some(
        (row) =>
          row.userId === targetUserRecord.id && row.organisationId === organisationRecord.id,
      ),
    ).toBe(true);
  });

  it("UPP-OUP-LIST-OTHER-09 — Reject list as blocked organisation standard user", async () => {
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

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const blockedOrgStandardUserPb = createPbConnection();
    const blockedOrgStandardUserPayload = userPayloadBuilder.forCreateRandomData();
    const blockedOrgStandardUserRecord = await blockedOrgStandardUserPb
      .collection(usersCollectionName)
      .create(blockedOrgStandardUserPayload);
    await blockedOrgStandardUserPb
      .collection(usersCollectionName)
      .authWithPassword(
        blockedOrgStandardUserPayload.email,
        blockedOrgStandardUserPayload.password,
      );

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: blockedOrgStandardUserRecord.id,
        role: "standard",
        status: "blocked",
      }),
    );

    const list = await blockedOrgStandardUserPb
      .collection(organisationUserPermissionsCollectionName)
      .getFullList();
    expect(
      list.some(
        (row) =>
          row.userId === targetUserRecord.id && row.organisationId === organisationRecord.id,
      ),
    ).toBe(false);
  });

  it(
    "UPP-OUP-LIST-NON-MEMBER-01 — Reject list as approved global user with no organisation membership",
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

      const targetUserPb = createPbConnection();
      const targetUserPayload = userPayloadBuilder.forCreateRandomData();
      const targetUserRecord = await targetUserPb
        .collection(usersCollectionName)
        .create(targetUserPayload);

      await superuserPb.collection(organisationUserPermissionsCollectionName).create(
        organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: organisationRecord.id,
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      );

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

      const list = await approvedGlobalStandardUserPb
        .collection(organisationUserPermissionsCollectionName)
        .getFullList();
      expect(
        list.some(
          (row) =>
            row.userId === targetUserRecord.id && row.organisationId === organisationRecord.id,
        ),
      ).toBe(false);
    },
  );
});