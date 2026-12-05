/** UPP-GUP-CREATE-OTHER-*: only superadmin may create globalUserPermissions for another user. */
import { globalUserPermissionsCollectionName, globalUserPermissionsPayloadBuilder } from "@repo/user-permissions-pb-ts-helpers";
import { describe, expect, it } from "vitest";
import {
  createAuthenticatedUser,
  createBootstrapSuperadmin,
  createUserWithGlobalPermissions,
} from "./_globalUserPermissionsMatrixActors";
import { setupGlobalUserPermissionsMatrixSuite } from "./_globalUserPermissionsMatrixSuite";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

const testMetadata =
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionCreate;
const { testSuiteName, createPbConnection, registerLifecycleHooks } =
  setupGlobalUserPermissionsMatrixSuite(testMetadata);

describe(`${testSuiteName} tests`, () => {
  registerLifecycleHooks();

  it("UPP-GUP-CREATE-OTHER-01 — Allow create as any superadmin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { record: targetUserRecord } = await createAuthenticatedUser(createPbConnection);

    const payload = globalUserPermissionsPayloadBuilder.forCreateData({
      userId: targetUserRecord.id,
      role: "standard",
      status: "approved",
    });
    const created = await superadminPb.collection(globalUserPermissionsCollectionName).create(payload);
    expect(created).toMatchObject(payload);
  });

  it("UPP-GUP-CREATE-OTHER-02 — Reject create as pending global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "pending",
    );
    const { record: targetUserRecord } = await createAuthenticatedUser(createPbConnection);

    await expect(
      adminPb.collection(globalUserPermissionsCollectionName).create(
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-CREATE-OTHER-03 — Reject create as approved global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "approved",
    );
    const { record: targetUserRecord } = await createAuthenticatedUser(createPbConnection);

    await expect(
      adminPb.collection(globalUserPermissionsCollectionName).create(
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-CREATE-OTHER-04 — Reject create as blocked global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "blocked",
    );
    const { record: targetUserRecord } = await createAuthenticatedUser(createPbConnection);

    await expect(
      adminPb.collection(globalUserPermissionsCollectionName).create(
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-CREATE-OTHER-05 — Reject create as pending global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "pending",
    );
    const { record: targetUserRecord } = await createAuthenticatedUser(createPbConnection);

    await expect(
      standardPb.collection(globalUserPermissionsCollectionName).create(
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-CREATE-OTHER-06 — Reject create as approved global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "approved",
    );
    const { record: targetUserRecord } = await createAuthenticatedUser(createPbConnection);

    await expect(
      standardPb.collection(globalUserPermissionsCollectionName).create(
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-CREATE-OTHER-07 — Reject create as blocked global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "blocked",
    );
    const { record: targetUserRecord } = await createAuthenticatedUser(createPbConnection);

    await expect(
      standardPb.collection(globalUserPermissionsCollectionName).create(
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: targetUserRecord.id,
          role: "standard",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();
  });
});