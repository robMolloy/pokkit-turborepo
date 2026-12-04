import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionView.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-GUP-VIEW-OTHER-01 — Allow view as any superadmin user", async () => {});

  it.skip("UPP-GUP-VIEW-OTHER-02 — Reject view as pending global admin user", async () => {});

  it.skip("UPP-GUP-VIEW-OTHER-03 — Allow view as approved global admin user", async () => {});

  it.skip("UPP-GUP-VIEW-OTHER-04 — Reject view as blocked global admin user", async () => {});

  it.skip("UPP-GUP-VIEW-OTHER-05 — Reject view as pending global standard user", async () => {});

  it.skip("UPP-GUP-VIEW-OTHER-06 — Allow view as approved global standard user", async () => {});

  it.skip("UPP-GUP-VIEW-OTHER-07 — Reject view as blocked global standard user", async () => {});
});
