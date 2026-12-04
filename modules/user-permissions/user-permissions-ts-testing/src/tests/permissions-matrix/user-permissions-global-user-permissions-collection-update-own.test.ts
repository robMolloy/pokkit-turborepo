import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionUpdateOwn.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-GUP-UPDATE-OWN-01 — Superadmin | Any | Update | isAllowed: false", async () => {});

  it.skip("UPP-GUP-UPDATE-OWN-02 — Admin | Pending | Update | isAllowed: false", async () => {});

  it.skip("UPP-GUP-UPDATE-OWN-03 — Admin | Approved | Update | isAllowed: false", async () => {});

  it.skip("UPP-GUP-UPDATE-OWN-04 — Admin | Blocked | Update | isAllowed: false", async () => {});

  it.skip("UPP-GUP-UPDATE-OWN-05 — Standard | Pending | Update | isAllowed: false", async () => {});

  it.skip("UPP-GUP-UPDATE-OWN-06 — Standard | Approved | Update | isAllowed: false", async () => {});

  it.skip("UPP-GUP-UPDATE-OWN-07 — Standard | Blocked | Update | isAllowed: false", async () => {});
});
