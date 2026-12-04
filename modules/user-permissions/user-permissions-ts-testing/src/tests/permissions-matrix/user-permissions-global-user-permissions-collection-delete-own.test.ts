import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionDeleteOwn.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-GUP-DELETE-OWN-01 — Superadmin | Any | Delete | isAllowed: false", async () => {});

  it.skip("UPP-GUP-DELETE-OWN-02 — Admin | Pending | Delete | isAllowed: false", async () => {});

  it.skip("UPP-GUP-DELETE-OWN-03 — Admin | Approved | Delete | isAllowed: true", async () => {});

  it.skip("UPP-GUP-DELETE-OWN-04 — Admin | Blocked | Delete | isAllowed: false", async () => {});

  it.skip("UPP-GUP-DELETE-OWN-05 — Standard | Pending | Delete | isAllowed: false", async () => {});

  it.skip("UPP-GUP-DELETE-OWN-06 — Standard | Approved | Delete | isAllowed: true", async () => {});

  it.skip("UPP-GUP-DELETE-OWN-07 — Standard | Blocked | Delete | isAllowed: false", async () => {});
});
