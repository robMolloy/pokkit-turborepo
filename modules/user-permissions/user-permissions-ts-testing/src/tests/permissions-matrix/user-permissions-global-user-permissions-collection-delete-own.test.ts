/** UPP-GUP-DELETE-OWN-*: superadmin cannot delete own row; approved admin/standard may delete own. */
import { globalUserPermissionsCollectionName } from "@repo/user-permissions-pb-ts-helpers";
import { describe, expect, it } from "vitest";
import {
  createBootstrapSuperadmin,
  createUserWithGlobalPermissions,
  getGlobalUserPermissionsForUserId,
} from "./_globalUserPermissionsMatrixActors";
import { setupGlobalUserPermissionsMatrixSuite } from "./_globalUserPermissionsMatrixSuite";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

const testMetadata =
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionDeleteOwn;
const { testSuiteName, createPbConnection, registerLifecycleHooks } =
  setupGlobalUserPermissionsMatrixSuite(testMetadata);

describe(`${testSuiteName} tests`, () => {
  registerLifecycleHooks();

  it("UPP-GUP-DELETE-OWN-01 — Reject delete as any superadmin user", async () => {
    const { pb: superadminPb, record: superadminRecord } =
      await createBootstrapSuperadmin(createPbConnection);
    const ownGup = await getGlobalUserPermissionsForUserId(superadminPb, superadminRecord.id);

    await expect(
      superadminPb.collection(globalUserPermissionsCollectionName).delete(ownGup.id),
    ).rejects.toThrow();
  });

  it("UPP-GUP-DELETE-OWN-02 — Reject delete as pending global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb, gup } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "pending",
    );

    await expect(adminPb.collection(globalUserPermissionsCollectionName).delete(gup.id)).rejects.toThrow();
  });

  it("UPP-GUP-DELETE-OWN-03 — Allow delete as approved global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb, gup } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "approved",
    );

    const deleted = await adminPb.collection(globalUserPermissionsCollectionName).delete(gup.id);
    expect(deleted).toBe(true);
  });

  it("UPP-GUP-DELETE-OWN-04 — Reject delete as blocked global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb, gup } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "blocked",
    );

    await expect(adminPb.collection(globalUserPermissionsCollectionName).delete(gup.id)).rejects.toThrow();
  });

  it("UPP-GUP-DELETE-OWN-05 — Reject delete as pending global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb, gup } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "pending",
    );

    await expect(
      standardPb.collection(globalUserPermissionsCollectionName).delete(gup.id),
    ).rejects.toThrow();
  });

  it("UPP-GUP-DELETE-OWN-06 — Allow delete as approved global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb, gup } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "approved",
    );

    const deleted = await standardPb.collection(globalUserPermissionsCollectionName).delete(gup.id);
    expect(deleted).toBe(true);
  });

  it("UPP-GUP-DELETE-OWN-07 — Reject delete as blocked global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb, gup } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "blocked",
    );

    await expect(
      standardPb.collection(globalUserPermissionsCollectionName).delete(gup.id),
    ).rejects.toThrow();
  });
});