import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionCreateOwn.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-GUP-CREATE-OWN-01 — Superadmin | Any | Create | isAllowed: false", async () => {});

  it.skip("UPP-GUP-CREATE-OWN-02 — Admin | Pending | Create | isAllowed: false", async () => {});

  it.skip("UPP-GUP-CREATE-OWN-03 — Admin | Approved | Create | isAllowed: false", async () => {});

  it.skip("UPP-GUP-CREATE-OWN-04 — Admin | Blocked | Create | isAllowed: false", async () => {});

  it.skip("UPP-GUP-CREATE-OWN-05 — Standard | Pending | Create | isAllowed: false", async () => {});

  it.skip("UPP-GUP-CREATE-OWN-06 — Standard | Approved | Create | isAllowed: false", async () => {});

  it.skip("UPP-GUP-CREATE-OWN-07 — Standard | Blocked | Create | isAllowed: false", async () => {});
});
