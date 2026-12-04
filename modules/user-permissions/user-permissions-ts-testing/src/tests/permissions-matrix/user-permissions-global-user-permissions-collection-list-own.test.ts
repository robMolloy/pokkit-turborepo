import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionListOwn.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-GUP-LIST-OWN-01 — Superadmin | Any | List | isAllowed: true", async () => {});

  it.skip("UPP-GUP-LIST-OWN-02 — Admin | Pending | List | isAllowed: true", async () => {});

  it.skip("UPP-GUP-LIST-OWN-03 — Admin | Approved | List | isAllowed: true", async () => {});

  it.skip("UPP-GUP-LIST-OWN-04 — Admin | Blocked | List | isAllowed: true", async () => {});

  it.skip("UPP-GUP-LIST-OWN-05 — Standard | Pending | List | isAllowed: true", async () => {});

  it.skip("UPP-GUP-LIST-OWN-06 — Standard | Approved | List | isAllowed: true", async () => {});

  it.skip("UPP-GUP-LIST-OWN-07 — Standard | Blocked | List | isAllowed: true", async () => {});
});
