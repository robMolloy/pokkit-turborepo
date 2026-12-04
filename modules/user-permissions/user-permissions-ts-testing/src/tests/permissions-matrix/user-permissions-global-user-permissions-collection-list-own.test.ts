import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionListOwn.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-GUP-LIST-OWN-01 — Allow list as any superadmin user", async () => {});

  it.skip("UPP-GUP-LIST-OWN-02 — Allow list as pending global admin user", async () => {});

  it.skip("UPP-GUP-LIST-OWN-03 — Allow list as approved global admin user", async () => {});

  it.skip("UPP-GUP-LIST-OWN-04 — Allow list as blocked global admin user", async () => {});

  it.skip("UPP-GUP-LIST-OWN-05 — Allow list as pending global standard user", async () => {});

  it.skip("UPP-GUP-LIST-OWN-06 — Allow list as approved global standard user", async () => {});

  it.skip("UPP-GUP-LIST-OWN-07 — Allow list as blocked global standard user", async () => {});
});
