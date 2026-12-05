/** UPP-GUP-VIEW-OTHER-*: viewing another user's globalUserPermissions row. */
import { globalUserPermissionsCollectionName } from "@repo/user-permissions-pb-ts-helpers";
import { describe, expect, it } from "vitest";
import {
  createBootstrapSuperadmin,
  createOtherTargetUser,
  createUserWithGlobalPermissions,
  getGlobalUserPermissionsForUserId,
} from "./_globalUserPermissionsMatrixActors";
import { setupGlobalUserPermissionsMatrixSuite } from "./_globalUserPermissionsMatrixSuite";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

const testMetadata =
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionView;
const { testSuiteName, createPbConnection, registerLifecycleHooks } =
  setupGlobalUserPermissionsMatrixSuite(testMetadata);

describe(`${testSuiteName} tests`, () => {
  registerLifecycleHooks();

  it("UPP-GUP-VIEW-OTHER-01 — Allow view as any superadmin user", async () => {
    const { pb: superadminPb, record: superadminRecord } =
      await createBootstrapSuperadmin(createPbConnection);
    const { gup: targetGup } = await createOtherTargetUser(createPbConnection, superadminPb);
    const superadminGup = await getGlobalUserPermissionsForUserId(superadminPb, superadminRecord.id);

    const viewed = await superadminPb.collection(globalUserPermissionsCollectionName).getOne(targetGup.id);
    expect(viewed.id).toBe(targetGup.id);

    const viewedSuperadmin = await superadminPb
      .collection(globalUserPermissionsCollectionName)
      .getOne(superadminGup.id);
    expect(viewedSuperadmin.userId).toBe(superadminRecord.id);
  });

  it("UPP-GUP-VIEW-OTHER-02 — Reject view as pending global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "pending",
    );
    const { gup: targetGup } = await createOtherTargetUser(createPbConnection, superadminPb);

    await expect(
      adminPb.collection(globalUserPermissionsCollectionName).getOne(targetGup.id),
    ).rejects.toThrow();
  });

  it("UPP-GUP-VIEW-OTHER-03 — Allow view as approved global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "approved",
    );
    const { gup: targetGup } = await createOtherTargetUser(createPbConnection, superadminPb);

    const viewed = await adminPb.collection(globalUserPermissionsCollectionName).getOne(targetGup.id);
    expect(viewed.userId).toBe(targetGup.userId);
  });

  it("UPP-GUP-VIEW-OTHER-04 — Reject view as blocked global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "blocked",
    );
    const { gup: targetGup } = await createOtherTargetUser(createPbConnection, superadminPb);

    await expect(
      adminPb.collection(globalUserPermissionsCollectionName).getOne(targetGup.id),
    ).rejects.toThrow();
  });

  it("UPP-GUP-VIEW-OTHER-05 — Reject view as pending global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "pending",
    );
    const { gup: targetGup } = await createOtherTargetUser(createPbConnection, superadminPb);

    await expect(
      standardPb.collection(globalUserPermissionsCollectionName).getOne(targetGup.id),
    ).rejects.toThrow();
  });

  it("UPP-GUP-VIEW-OTHER-06 — Allow view as approved global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "approved",
    );
    const { gup: targetGup } = await createOtherTargetUser(createPbConnection, superadminPb);

    const viewed = await standardPb.collection(globalUserPermissionsCollectionName).getOne(targetGup.id);
    expect(viewed.userId).toBe(targetGup.userId);
  });

  it("UPP-GUP-VIEW-OTHER-07 — Reject view as blocked global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "blocked",
    );
    const { gup: targetGup } = await createOtherTargetUser(createPbConnection, superadminPb);

    await expect(
      standardPb.collection(globalUserPermissionsCollectionName).getOne(targetGup.id),
    ).rejects.toThrow();
  });
});