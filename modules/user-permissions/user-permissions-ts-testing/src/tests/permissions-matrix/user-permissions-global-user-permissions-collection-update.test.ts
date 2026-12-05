/** UPP-GUP-UPDATE-OTHER-*: only superadmin may update another user's globalUserPermissions row. */
import {
  globalUserPermissionsCollectionName,
  globalUserPermissionsPayloadBuilder,
} from "@repo/user-permissions-pb-ts-helpers";
import { describe, expect, it } from "vitest";
import {
  createBootstrapSuperadmin,
  createOtherTargetUser,
  createUserWithGlobalPermissions,
} from "./_globalUserPermissionsMatrixActors";
import { setupGlobalUserPermissionsMatrixSuite } from "./_globalUserPermissionsMatrixSuite";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

const testMetadata =
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionUpdate;
const { testSuiteName, createPbConnection, registerLifecycleHooks } =
  setupGlobalUserPermissionsMatrixSuite(testMetadata);

describe(`${testSuiteName} tests`, () => {
  registerLifecycleHooks();

  it("UPP-GUP-UPDATE-OTHER-01 — Allow update as any superadmin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { gup: targetGup } = await createOtherTargetUser(createPbConnection, superadminPb);

    const updatePayload = globalUserPermissionsPayloadBuilder.forCreateData({
      userId: targetGup.userId,
      role: "standard",
      status: "blocked",
    });
    const updated = await superadminPb
      .collection(globalUserPermissionsCollectionName)
      .update(targetGup.id, updatePayload);
    expect(updated).toMatchObject(updatePayload);
  });

  it("UPP-GUP-UPDATE-OTHER-02 — Reject update as pending global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "pending",
    );
    const { gup: targetGup } = await createOtherTargetUser(createPbConnection, superadminPb);

    await expect(
      adminPb.collection(globalUserPermissionsCollectionName).update(
        targetGup.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: targetGup.userId,
          role: "standard",
          status: "blocked",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-UPDATE-OTHER-03 — Reject update as approved global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "approved",
    );
    const { gup: targetGup } = await createOtherTargetUser(createPbConnection, superadminPb);

    await expect(
      adminPb.collection(globalUserPermissionsCollectionName).update(
        targetGup.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: targetGup.userId,
          role: "standard",
          status: "blocked",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-UPDATE-OTHER-04 — Reject update as blocked global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "blocked",
    );
    const { gup: targetGup } = await createOtherTargetUser(createPbConnection, superadminPb);

    await expect(
      adminPb.collection(globalUserPermissionsCollectionName).update(
        targetGup.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: targetGup.userId,
          role: "standard",
          status: "blocked",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-UPDATE-OTHER-05 — Reject update as pending global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "pending",
    );
    const { gup: targetGup } = await createOtherTargetUser(createPbConnection, superadminPb);

    await expect(
      standardPb.collection(globalUserPermissionsCollectionName).update(
        targetGup.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: targetGup.userId,
          role: "standard",
          status: "blocked",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-UPDATE-OTHER-06 — Reject update as approved global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "approved",
    );
    const { gup: targetGup } = await createOtherTargetUser(createPbConnection, superadminPb);

    await expect(
      standardPb.collection(globalUserPermissionsCollectionName).update(
        targetGup.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: targetGup.userId,
          role: "standard",
          status: "blocked",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-UPDATE-OTHER-07 — Reject update as blocked global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "blocked",
    );
    const { gup: targetGup } = await createOtherTargetUser(createPbConnection, superadminPb);

    await expect(
      standardPb.collection(globalUserPermissionsCollectionName).update(
        targetGup.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: targetGup.userId,
          role: "standard",
          status: "blocked",
        }),
      ),
    ).rejects.toThrow();
  });
});