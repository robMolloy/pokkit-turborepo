/** UPP-GUP-LIST-OWN-*: every role may list their own globalUserPermissions row. */
import { globalUserPermissionsCollectionName } from "@repo/user-permissions-pb-ts-helpers";
import { describe, expect, it } from "vitest";
import {
  createBootstrapSuperadmin,
  createUserWithGlobalPermissions,
} from "./_globalUserPermissionsMatrixActors";
import { setupGlobalUserPermissionsMatrixSuite } from "./_globalUserPermissionsMatrixSuite";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

const testMetadata =
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionListOwn;
const { testSuiteName, createPbConnection, registerLifecycleHooks } =
  setupGlobalUserPermissionsMatrixSuite(testMetadata);

describe(`${testSuiteName} tests`, () => {
  registerLifecycleHooks();

  it("UPP-GUP-LIST-OWN-01 — Allow list as any superadmin user", async () => {
    const { pb: superadminPb, record: superadminRecord } =
      await createBootstrapSuperadmin(createPbConnection);
    const list = await superadminPb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === superadminRecord.id)).toBe(true);
  });

  it("UPP-GUP-LIST-OWN-02 — Allow list as pending global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb, record: adminRecord } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "pending",
    );
    const list = await adminPb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === adminRecord.id)).toBe(true);
  });

  it("UPP-GUP-LIST-OWN-03 — Allow list as approved global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb, record: adminRecord } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "approved",
    );
    const list = await adminPb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === adminRecord.id)).toBe(true);
  });

  it("UPP-GUP-LIST-OWN-04 — Allow list as blocked global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb, record: adminRecord } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "blocked",
    );
    const list = await adminPb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === adminRecord.id)).toBe(true);
  });

  it("UPP-GUP-LIST-OWN-05 — Allow list as pending global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb, record: standardRecord } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "pending",
    );
    const list = await standardPb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === standardRecord.id)).toBe(true);
  });

  it("UPP-GUP-LIST-OWN-06 — Allow list as approved global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb, record: standardRecord } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "approved",
    );
    const list = await standardPb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === standardRecord.id)).toBe(true);
  });

  it("UPP-GUP-LIST-OWN-07 — Allow list as blocked global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb, record: standardRecord } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "blocked",
    );
    const list = await standardPb.collection(globalUserPermissionsCollectionName).getFullList();
    expect(list.some((row) => row.userId === standardRecord.id)).toBe(true);
  });
});