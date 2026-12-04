import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionViewOwn.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-GUP-VIEW-OWN-01 — Allow view as any superadmin user", async () => {});

  it.skip("UPP-GUP-VIEW-OWN-02 — Allow view as pending global admin user", async () => {});

  it.skip("UPP-GUP-VIEW-OWN-03 — Allow view as approved global admin user", async () => {});

  it.skip("UPP-GUP-VIEW-OWN-04 — Allow view as blocked global admin user", async () => {});

  it.skip("UPP-GUP-VIEW-OWN-05 — Allow view as pending global standard user", async () => {});

  it.skip("UPP-GUP-VIEW-OWN-06 — Allow view as approved global standard user", async () => {});

  it.skip("UPP-GUP-VIEW-OWN-07 — Allow view as blocked global standard user", async () => {});
});
