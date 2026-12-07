/** UPP-OUP-UPDATE-OTHER-*: updating another user's organisationUserPermissions row. */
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
  userPermissionsOrganisationMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionUpdate;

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

  it("UPP-OUP-UPDATE-OTHER-01 — Reject update as pending organisation superadmin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    const targetOup = await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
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
      .authWithPassword(pendingOrgSuperadminUserPayload.email, pendingOrgSuperadminUserPayload.password);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create({
      organisationId: organisationRecord.id,
      userId: pendingOrgSuperadminUserRecord.id,
      role: "superadmin",
      status: "pending",
    });


    await expect(
      pendingOrgSuperadminUserPb.collection(organisationUserPermissionsCollectionName).update(
        targetOup.id,
        organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: targetOup.organisationId,
          userId: targetOup.userId,
          role: "standard",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-OUP-UPDATE-OTHER-02 — Allow update as approved organisation superadmin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    const targetOup = await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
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
      .authWithPassword(approvedOrgSuperadminUserPayload.email, approvedOrgSuperadminUserPayload.password);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create({
      organisationId: organisationRecord.id,
      userId: approvedOrgSuperadminUserRecord.id,
      role: "superadmin",
      status: "approved",
    });


    const updatedOup = await approvedOrgSuperadminUserPb
      .collection(organisationUserPermissionsCollectionName)
      .update(targetOup.id, organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: targetOup.organisationId,
          userId: targetOup.userId,
          role: "standard",
          status: "approved",
        }));
    expect(updatedOup).toMatchObject({ role: "standard", status: "approved" });
  });

  it("UPP-OUP-UPDATE-OTHER-03 — Reject update as blocked organisation superadmin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    const targetOup = await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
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
      .authWithPassword(blockedOrgSuperadminUserPayload.email, blockedOrgSuperadminUserPayload.password);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create({
      organisationId: organisationRecord.id,
      userId: blockedOrgSuperadminUserRecord.id,
      role: "superadmin",
      status: "blocked",
    });


    await expect(
      blockedOrgSuperadminUserPb.collection(organisationUserPermissionsCollectionName).update(
        targetOup.id,
        organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: targetOup.organisationId,
          userId: targetOup.userId,
          role: "standard",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-OUP-UPDATE-OTHER-04 — Reject update as pending organisation admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    const targetOup = await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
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


    await expect(
      pendingOrgAdminUserPb.collection(organisationUserPermissionsCollectionName).update(
        targetOup.id,
        organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: targetOup.organisationId,
          userId: targetOup.userId,
          role: "standard",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-OUP-UPDATE-OTHER-05 — Reject update as approved organisation admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    const targetOup = await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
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


    await expect(
      approvedOrgAdminUserPb.collection(organisationUserPermissionsCollectionName).update(
        targetOup.id,
        organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: targetOup.organisationId,
          userId: targetOup.userId,
          role: "standard",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-OUP-UPDATE-OTHER-06 — Reject update as blocked organisation admin user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    const targetOup = await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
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


    await expect(
      blockedOrgAdminUserPb.collection(organisationUserPermissionsCollectionName).update(
        targetOup.id,
        organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: targetOup.organisationId,
          userId: targetOup.userId,
          role: "standard",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-OUP-UPDATE-OTHER-07 — Reject update as pending organisation standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    const targetOup = await superuserPb.collection(organisationUserPermissionsCollectionName).create(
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
      .authWithPassword(pendingOrgStandardUserPayload.email, pendingOrgStandardUserPayload.password);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: pendingOrgStandardUserRecord.id,
        role: "standard",
        status: "pending",
      }),
    );


    await expect(
      pendingOrgStandardUserPb.collection(organisationUserPermissionsCollectionName).update(
        targetOup.id,
        organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: targetOup.organisationId,
          userId: targetOup.userId,
          role: "standard",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-OUP-UPDATE-OTHER-08 — Reject update as approved organisation standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    const targetOup = await superuserPb.collection(organisationUserPermissionsCollectionName).create(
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
      .authWithPassword(approvedOrgStandardUserPayload.email, approvedOrgStandardUserPayload.password);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: approvedOrgStandardUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );


    await expect(
      approvedOrgStandardUserPb.collection(organisationUserPermissionsCollectionName).update(
        targetOup.id,
        organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: targetOup.organisationId,
          userId: targetOup.userId,
          role: "standard",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-OUP-UPDATE-OTHER-09 — Reject update as blocked organisation standard user", async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    const targetOup = await superuserPb.collection(organisationUserPermissionsCollectionName).create(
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
      .authWithPassword(blockedOrgStandardUserPayload.email, blockedOrgStandardUserPayload.password);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: blockedOrgStandardUserRecord.id,
        role: "standard",
        status: "blocked",
      }),
    );


    await expect(
      blockedOrgStandardUserPb.collection(organisationUserPermissionsCollectionName).update(
        targetOup.id,
        organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: targetOup.organisationId,
          userId: targetOup.userId,
          role: "standard",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();
  });

  it(
    "UPP-OUP-UPDATE-NON-MEMBER-01 — Reject update as approved global user with no organisation membership",
    async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    const targetOup = await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const globalUserPb = createPbConnection();
    const globalUserPayload = userPayloadBuilder.forCreateRandomData();
    const globalUserRecord = await globalUserPb
      .collection(usersCollectionName)
      .create(globalUserPayload);
    await globalUserPb
      .collection(usersCollectionName)
      .authWithPassword(globalUserPayload.email, globalUserPayload.password);

    await superuserPb.collection(globalUserPermissionsCollectionName).create(
      globalUserPermissionsPayloadBuilder.forCreateData({
        userId: globalUserRecord.id,
        role: "standard",
        status: "approved",
      }),
    );

    await expect(globalUserPb.collection(organisationUserPermissionsCollectionName).update(
        targetOup.id,
        organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: targetOup.organisationId,
          userId: targetOup.userId,
          role: "standard",
          status: "approved",
        }),
      )).rejects.toThrow();
    },
  );

  it(
    "UPP-OUP-UPDATE-ISOLATION-01 — Reject update as approved organisation superadmin user for another organisation's record",
    async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisation1Payload = organisationsPayloadBuilder.forCreateRandomData();
    const organisation1Record = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisation1Payload);

    const organisation2Payload = organisationsPayloadBuilder.forCreateRandomData();
    const organisation2Record = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisation2Payload);

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);

    const targetOup = await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisation2Record.id,
        userId: targetUserRecord.id,
        role: "admin",
        status: "approved",
      }),
    );

    const org1SuperadminUserPb = createPbConnection();
    const org1SuperadminUserPayload = userPayloadBuilder.forCreateRandomData();
    const org1SuperadminUserRecord = await org1SuperadminUserPb
      .collection(usersCollectionName)
      .create(org1SuperadminUserPayload);
    await org1SuperadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(org1SuperadminUserPayload.email, org1SuperadminUserPayload.password);

    await superuserPb.collection(organisationUserPermissionsCollectionName).create({
      organisationId: organisation1Record.id,
      userId: org1SuperadminUserRecord.id,
      role: "superadmin",
      status: "approved",
    });

    await expect(org1SuperadminUserPb.collection(organisationUserPermissionsCollectionName).update(
        targetOup.id,
        organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: targetOup.organisationId,
          userId: targetOup.userId,
          role: "standard",
          status: "approved",
        }),
      )).rejects.toThrow();
    },
  );

  it(
    "UPP-OUP-UPDATE-IDENTITY-LOCK-01 — Reject update when userId or organisationId would change on organisation user permission",
    async () => {
    const superadminUserPb = createPbConnection();
    const superadminUserPayload = userPayloadBuilder.forCreateRandomData();
    await superadminUserPb.collection(usersCollectionName).create(superadminUserPayload);
    await superadminUserPb
      .collection(usersCollectionName)
      .authWithPassword(superadminUserPayload.email, superadminUserPayload.password);

    const organisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const organisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(organisationPayload);

    const targetUserPb = createPbConnection();
    const targetUserPayload = userPayloadBuilder.forCreateRandomData();
    const targetUserRecord = await targetUserPb
      .collection(usersCollectionName)
      .create(targetUserPayload);

    const superuserPb = createPbConnection();
    await superuserPb
      .collection(superusersCollectionName)
      .authWithPassword(superuserEmail, superuserPassword);
    const targetOup = await superuserPb.collection(organisationUserPermissionsCollectionName).create(
      organisationUserPermissionsPayloadBuilder.forCreateData({
        organisationId: organisationRecord.id,
        userId: targetUserRecord.id,
        role: "admin",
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

    await superuserPb.collection(organisationUserPermissionsCollectionName).create({
      organisationId: organisationRecord.id,
      userId: approvedOrgSuperadminUserRecord.id,
      role: "superadmin",
      status: "approved",
    });

    const otherUserPb = createPbConnection();
    const otherUserPayload = userPayloadBuilder.forCreateRandomData();
    const otherUserRecord = await otherUserPb
      .collection(usersCollectionName)
      .create(otherUserPayload);

    const otherOrganisationPayload = organisationsPayloadBuilder.forCreateRandomData();
    const otherOrganisationRecord = await superadminUserPb
      .collection(organisationsCollectionName)
      .create(otherOrganisationPayload);

    await expect(
      approvedOrgSuperadminUserPb.collection(organisationUserPermissionsCollectionName).update(
        targetOup.id,
        organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: targetOup.organisationId,
          userId: otherUserRecord.id,
          role: "admin",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();

    await expect(
      approvedOrgSuperadminUserPb.collection(organisationUserPermissionsCollectionName).update(
        targetOup.id,
        organisationUserPermissionsPayloadBuilder.forCreateData({
          organisationId: otherOrganisationRecord.id,
          userId: targetOup.userId,
          role: "admin",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();
    },
  );

});
