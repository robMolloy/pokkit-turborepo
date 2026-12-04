import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionCreate.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-GUP-CREATE-OTHER-01 — Allow create as any superadmin user", async () => {});

  it.skip("UPP-GUP-CREATE-OTHER-02 — Reject create as pending global admin user", async () => {});

  it.skip("UPP-GUP-CREATE-OTHER-03 — Reject create as approved global admin user", async () => {});

  it.skip("UPP-GUP-CREATE-OTHER-04 — Reject create as blocked global admin user", async () => {});

  it.skip("UPP-GUP-CREATE-OTHER-05 — Reject create as pending global standard user", async () => {});

  it.skip("UPP-GUP-CREATE-OTHER-06 — Reject create as approved global standard user", async () => {});

  it.skip("UPP-GUP-CREATE-OTHER-07 — Reject create as blocked global standard user", async () => {});
});
