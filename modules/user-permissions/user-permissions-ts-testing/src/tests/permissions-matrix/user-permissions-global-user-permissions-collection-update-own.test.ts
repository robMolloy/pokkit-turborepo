/** UPP-GUP-UPDATE-OWN-*: no role may update their own globalUserPermissions row. */
import {
  globalUserPermissionsCollectionName,
  globalUserPermissionsPayloadBuilder,
} from "@repo/user-permissions-pb-ts-helpers";
import { describe, expect, it } from "vitest";
import {
  createBootstrapSuperadmin,
  createUserWithGlobalPermissions,
  getGlobalUserPermissionsForUserId,
} from "./_globalUserPermissionsMatrixActors";
import { setupGlobalUserPermissionsMatrixSuite } from "./_globalUserPermissionsMatrixSuite";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

const testMetadata =
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionUpdateOwn;
const { testSuiteName, createPbConnection, registerLifecycleHooks } =
  setupGlobalUserPermissionsMatrixSuite(testMetadata);

describe(`${testSuiteName} tests`, () => {
  registerLifecycleHooks();

  it("UPP-GUP-UPDATE-OWN-01 — Reject update as any superadmin user", async () => {
    const { pb: superadminPb, record: superadminRecord } =
      await createBootstrapSuperadmin(createPbConnection);
    const ownGup = await getGlobalUserPermissionsForUserId(superadminPb, superadminRecord.id);

    await expect(
      superadminPb.collection(globalUserPermissionsCollectionName).update(
        ownGup.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: superadminRecord.id,
          role: "superadmin",
          status: "blocked",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-UPDATE-OWN-02 — Reject update as pending global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb, gup } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "pending",
    );

    await expect(
      adminPb.collection(globalUserPermissionsCollectionName).update(
        gup.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: gup.userId,
          role: "admin",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-UPDATE-OWN-03 — Reject update as approved global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb, gup } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "approved",
    );

    await expect(
      adminPb.collection(globalUserPermissionsCollectionName).update(
        gup.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: gup.userId,
          role: "admin",
          status: "blocked",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-UPDATE-OWN-04 — Reject update as blocked global admin user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: adminPb, gup } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "admin",
      "blocked",
    );

    await expect(
      adminPb.collection(globalUserPermissionsCollectionName).update(
        gup.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: gup.userId,
          role: "admin",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-UPDATE-OWN-05 — Reject update as pending global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb, gup } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "pending",
    );

    await expect(
      standardPb.collection(globalUserPermissionsCollectionName).update(
        gup.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: gup.userId,
          role: "standard",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-UPDATE-OWN-06 — Reject update as approved global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb, gup } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "approved",
    );

    await expect(
      standardPb.collection(globalUserPermissionsCollectionName).update(
        gup.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: gup.userId,
          role: "standard",
          status: "blocked",
        }),
      ),
    ).rejects.toThrow();
  });

  it("UPP-GUP-UPDATE-OWN-07 — Reject update as blocked global standard user", async () => {
    const { pb: superadminPb } = await createBootstrapSuperadmin(createPbConnection);
    const { pb: standardPb, gup } = await createUserWithGlobalPermissions(
      createPbConnection,
      superadminPb,
      "standard",
      "blocked",
    );

    await expect(
      standardPb.collection(globalUserPermissionsCollectionName).update(
        gup.id,
        globalUserPermissionsPayloadBuilder.forCreateData({
          userId: gup.userId,
          role: "standard",
          status: "approved",
        }),
      ),
    ).rejects.toThrow();
  });
});