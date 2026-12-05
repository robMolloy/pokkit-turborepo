/** UPP-GUP-VIEW-OWN-*: every role may view their own globalUserPermissions row. */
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
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionViewOwn;
const { testSuiteName, createPbConnection, registerLifecycleHooks } =
  setupGlobalUserPermissionsMatrixSuite(testMetadata);

describe(`${testSuiteName} tests`, () => {
  registerLifecycleHooks();

  it("UPP-GUP-VIEW-OWN-01 — Allow view as any superadmin user", async () => {
    const { pb: superadminPb, record: superadminRecord } =
      await createBootstrapSuperadmin(createPbConnection);
    const ownGup = await getGlobalUserPermissionsForUserId(superadminPb, superadminRecord.id);
    const viewed = await superadminPb.collection(globalUserPermissionsCollectionName).getOne(ownGup.id);
    expect(viewed.userId).toBe(superadminRecord.id);
    expect(viewed.role).toBe("superadmin");
  });

  it("UPP-GUP-VIEW-OWN-02 — Allow view as pending global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb, gup } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "pending",
    );
    const viewed = await adminPb.collection(globalUserPermissionsCollectionName).getOne(gup.id);
    expect(viewed).toMatchObject({ role: "admin", status: "pending", userId: gup.userId });
  });

  it("UPP-GUP-VIEW-OWN-03 — Allow view as approved global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb, gup } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "approved",
    );
    const viewed = await adminPb.collection(globalUserPermissionsCollectionName).getOne(gup.id);
    expect(viewed).toMatchObject({ role: "admin", status: "approved" });
  });

  it("UPP-GUP-VIEW-OWN-04 — Allow view as blocked global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb, gup } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "blocked",
    );
    const viewed = await adminPb.collection(globalUserPermissionsCollectionName).getOne(gup.id);
    expect(viewed).toMatchObject({ role: "admin", status: "blocked" });
  });

  it("UPP-GUP-VIEW-OWN-05 — Allow view as pending global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb, gup } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "pending",
    );
    const viewed = await standardPb.collection(globalUserPermissionsCollectionName).getOne(gup.id);
    expect(viewed).toMatchObject({ role: "standard", status: "pending" });
  });

  it("UPP-GUP-VIEW-OWN-06 — Allow view as approved global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb, gup } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "approved",
    );
    const viewed = await standardPb.collection(globalUserPermissionsCollectionName).getOne(gup.id);
    expect(viewed).toMatchObject({ role: "standard", status: "approved" });
  });

  it("UPP-GUP-VIEW-OWN-07 — Allow view as blocked global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb, gup } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "blocked",
    );
    const viewed = await standardPb.collection(globalUserPermissionsCollectionName).getOne(gup.id);
    expect(viewed).toMatchObject({ role: "standard", status: "blocked" });
  });
});