import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionList.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-GUP-LIST-OTHER-01 — Allow list as any superadmin user", async () => {});

  it.skip("UPP-GUP-LIST-OTHER-02 — Reject list as pending global admin user", async () => {});

  it.skip("UPP-GUP-LIST-OTHER-03 — Allow list as approved global admin user", async () => {});

  it.skip("UPP-GUP-LIST-OTHER-04 — Reject list as blocked global admin user", async () => {});

  it.skip("UPP-GUP-LIST-OTHER-05 — Reject list as pending global standard user", async () => {});

  it.skip("UPP-GUP-LIST-OTHER-06 — Allow list as approved global standard user", async () => {});

  it.skip("UPP-GUP-LIST-OTHER-07 — Reject list as blocked global standard user", async () => {});
});
