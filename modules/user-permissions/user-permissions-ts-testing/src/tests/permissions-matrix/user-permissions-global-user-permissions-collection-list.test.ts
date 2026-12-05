/** UPP-GUP-LIST-OTHER-*: listing globalUserPermissions must include other users when allowed. */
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
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionList;
const { testSuiteName, createPbConnection, registerLifecycleHooks } =
  setupGlobalUserPermissionsMatrixSuite(testMetadata);

describe(`${testSuiteName} tests`, () => {
  registerLifecycleHooks();

  it("UPP-GUP-LIST-OTHER-01 — Allow list as any superadmin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { record: targetRecord } = await createOtherTargetUser(createPbConnection, superadminPb);

    const list = await superadminPb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetRecord.id)).toBe(true);
    expect(list.length).toBeGreaterThanOrEqual(2);
  });

  it("UPP-GUP-LIST-OTHER-02 — Reject list as pending global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb, record: adminRecord } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "pending",
    );
    const { record: targetRecord } = await createOtherTargetUser(createPbConnection, superadminPb);

    const list = await adminPb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetRecord.id)).toBe(false);
    expect(list.some((row) => row.userId === adminRecord.id)).toBe(true);
  });

  it("UPP-GUP-LIST-OTHER-03 — Allow list as approved global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "approved",
    );
    const { record: targetRecord } = await createOtherTargetUser(createPbConnection, superadminPb);

    const list = await adminPb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetRecord.id)).toBe(true);
    expect(list.length).toBeGreaterThanOrEqual(2);
  });

  it("UPP-GUP-LIST-OTHER-04 — Reject list as blocked global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb, record: adminRecord } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "blocked",
    );
    const { record: targetRecord } = await createOtherTargetUser(createPbConnection, superadminPb);

    const list = await adminPb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetRecord.id)).toBe(false);
    expect(list.some((row) => row.userId === adminRecord.id)).toBe(true);
  });

  it("UPP-GUP-LIST-OTHER-05 — Reject list as pending global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb, record: standardRecord } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "pending",
    );
    const { record: targetRecord } = await createOtherTargetUser(createPbConnection, superadminPb);

    const list = await standardPb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetRecord.id)).toBe(false);
    expect(list.some((row) => row.userId === standardRecord.id)).toBe(true);
  });

  it("UPP-GUP-LIST-OTHER-06 — Allow list as approved global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "approved",
    );
    const { record: targetRecord } = await createOtherTargetUser(createPbConnection, superadminPb);

    const list = await standardPb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetRecord.id)).toBe(true);
    expect(list.length).toBeGreaterThanOrEqual(2);
  });

  it("UPP-GUP-LIST-OTHER-07 — Reject list as blocked global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb, record: standardRecord } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "blocked",
    );
    const { record: targetRecord } = await createOtherTargetUser(createPbConnection, superadminPb);

    const list = await standardPb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === targetRecord.id)).toBe(false);
    expect(list.some((row) => row.userId === standardRecord.id)).toBe(true);
  });
});