import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionList.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-GUP-LIST-OTHER-01 — Superadmin | Any | List | isAllowed: true", async () => {});

  it.skip("UPP-GUP-LIST-OTHER-02 — Admin | Pending | List | isAllowed: false", async () => {});

  it.skip("UPP-GUP-LIST-OTHER-03 — Admin | Approved | List | isAllowed: true", async () => {});

  it.skip("UPP-GUP-LIST-OTHER-04 — Admin | Blocked | List | isAllowed: false", async () => {});

  it.skip("UPP-GUP-LIST-OTHER-05 — Standard | Pending | List | isAllowed: false", async () => {});

  it.skip("UPP-GUP-LIST-OTHER-06 — Standard | Approved | List | isAllowed: true", async () => {});

  it.skip("UPP-GUP-LIST-OTHER-07 — Standard | Blocked | List | isAllowed: false", async () => {});
});
