import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionUpdate.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-GUP-UPDATE-OTHER-01 — Superadmin | Any | Update | isAllowed: true", async () => {});

  it.skip("UPP-GUP-UPDATE-OTHER-02 — Admin | Pending | Update | isAllowed: false", async () => {});

  it.skip("UPP-GUP-UPDATE-OTHER-03 — Admin | Approved | Update | isAllowed: false", async () => {});

  it.skip("UPP-GUP-UPDATE-OTHER-04 — Admin | Blocked | Update | isAllowed: false", async () => {});

  it.skip("UPP-GUP-UPDATE-OTHER-05 — Standard | Pending | Update | isAllowed: false", async () => {});

  it.skip("UPP-GUP-UPDATE-OTHER-06 — Standard | Approved | Update | isAllowed: false", async () => {});

  it.skip("UPP-GUP-UPDATE-OTHER-07 — Standard | Blocked | Update | isAllowed: false", async () => {});
});
