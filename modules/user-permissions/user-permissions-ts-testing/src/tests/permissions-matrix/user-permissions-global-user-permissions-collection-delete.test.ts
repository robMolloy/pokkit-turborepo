import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionDelete.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-GUP-DELETE-OTHER-01 — Superadmin | Any | Delete | isAllowed: true", async () => {});

  it.skip("UPP-GUP-DELETE-OTHER-02 — Admin | Pending | Delete | isAllowed: false", async () => {});

  it.skip("UPP-GUP-DELETE-OTHER-03 — Admin | Approved | Delete | isAllowed: false", async () => {});

  it.skip("UPP-GUP-DELETE-OTHER-04 — Admin | Blocked | Delete | isAllowed: false", async () => {});

  it.skip("UPP-GUP-DELETE-OTHER-05 — Standard | Pending | Delete | isAllowed: false", async () => {});

  it.skip("UPP-GUP-DELETE-OTHER-06 — Standard | Approved | Delete | isAllowed: false", async () => {});

  it.skip("UPP-GUP-DELETE-OTHER-07 — Standard | Blocked | Delete | isAllowed: false", async () => {});
});
