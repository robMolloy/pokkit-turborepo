/** UPP-GUP-DELETE-OTHER-*: only superadmin may delete another user's globalUserPermissions row. */
import { globalUserPermissionsCollectionName } from "@repo/user-permissions-pb-ts-helpers";
import { describe, expect, it } from "vitest";
import {
  createBootstrapSuperadmin,
  createOtherTargetUser,
  createUserWithGlobalPermissions,
} from "./_globalUserPermissionsMatrixActors";
import { setupGlobalUserPermissionsMatrixSuite } from "./_globalUserPermissionsMatrixSuite";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

const testMetadata =
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionDelete;
const { testSuiteName, createPbConnection, registerLifecycleHooks } =
  setupGlobalUserPermissionsMatrixSuite(testMetadata);

describe(`${testSuiteName} tests`, () => {
  registerLifecycleHooks();

  it("UPP-GUP-DELETE-OTHER-01 — Allow delete as any superadmin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { gup: targetGup } = await createOtherTargetUser(createPbConnection, superadminPb);

    const deleted = await superadminPb.collection(globalUserPermissionsCollectionName).delete(targetGup.id);
    expect(deleted).toBe(true);
  });

  it("UPP-GUP-DELETE-OTHER-02 — Reject delete as pending global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "pending",
    );
    const { gup: targetGup } = await createOtherTargetUser(createPbConnection, superadminPb);

    await expect(
      adminPb.collection(globalUserPermissionsCollectionName).delete(targetGup.id),
    ).rejects.toThrow();
  });

  it("UPP-GUP-DELETE-OTHER-03 — Reject delete as approved global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "approved",
    );
    const { gup: targetGup } = await createOtherTargetUser(createPbConnection, superadminPb);

    await expect(
      adminPb.collection(globalUserPermissionsCollectionName).delete(targetGup.id),
    ).rejects.toThrow();
  });

  it("UPP-GUP-DELETE-OTHER-04 — Reject delete as blocked global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "blocked",
    );
    const { gup: targetGup } = await createOtherTargetUser(createPbConnection, superadminPb);

    await expect(
      adminPb.collection(globalUserPermissionsCollectionName).delete(targetGup.id),
    ).rejects.toThrow();
  });

  it("UPP-GUP-DELETE-OTHER-05 — Reject delete as pending global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "pending",
    );
    const { gup: targetGup } = await createOtherTargetUser(createPbConnection, superadminPb);

    await expect(
      standardPb.collection(globalUserPermissionsCollectionName).delete(targetGup.id),
    ).rejects.toThrow();
  });

  it("UPP-GUP-DELETE-OTHER-06 — Reject delete as approved global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "approved",
    );
    const { gup: targetGup } = await createOtherTargetUser(createPbConnection, superadminPb);

    await expect(
      standardPb.collection(globalUserPermissionsCollectionName).delete(targetGup.id),
    ).rejects.toThrow();
  });

  it("UPP-GUP-DELETE-OTHER-07 — Reject delete as blocked global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "blocked",
    );
    const { gup: targetGup } = await createOtherTargetUser(createPbConnection, superadminPb);

    await expect(
      standardPb.collection(globalUserPermissionsCollectionName).delete(targetGup.id),
    ).rejects.toThrow();
  });
});