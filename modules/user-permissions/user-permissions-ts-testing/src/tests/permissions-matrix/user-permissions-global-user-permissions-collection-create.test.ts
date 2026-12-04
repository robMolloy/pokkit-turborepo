import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionCreate.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-GUP-CREATE-OTHER-01 — Superadmin | Any | Create | isAllowed: true", async () => {});

  it.skip("UPP-GUP-CREATE-OTHER-02 — Admin | Pending | Create | isAllowed: false", async () => {});

  it.skip("UPP-GUP-CREATE-OTHER-03 — Admin | Approved | Create | isAllowed: false", async () => {});

  it.skip("UPP-GUP-CREATE-OTHER-04 — Admin | Blocked | Create | isAllowed: false", async () => {});

  it.skip("UPP-GUP-CREATE-OTHER-05 — Standard | Pending | Create | isAllowed: false", async () => {});

  it.skip("UPP-GUP-CREATE-OTHER-06 — Standard | Approved | Create | isAllowed: false", async () => {});

  it.skip("UPP-GUP-CREATE-OTHER-07 — Standard | Blocked | Create | isAllowed: false", async () => {});
});
