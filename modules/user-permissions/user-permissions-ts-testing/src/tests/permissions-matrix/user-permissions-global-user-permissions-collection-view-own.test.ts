import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionViewOwn.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-GUP-VIEW-OWN-01 — Superadmin | Any | View | isAllowed: true", async () => {});

  it.skip("UPP-GUP-VIEW-OWN-02 — Admin | Pending | View | isAllowed: true", async () => {});

  it.skip("UPP-GUP-VIEW-OWN-03 — Admin | Approved | View | isAllowed: true", async () => {});

  it.skip("UPP-GUP-VIEW-OWN-04 — Admin | Blocked | View | isAllowed: true", async () => {});

  it.skip("UPP-GUP-VIEW-OWN-05 — Standard | Pending | View | isAllowed: true", async () => {});

  it.skip("UPP-GUP-VIEW-OWN-06 — Standard | Approved | View | isAllowed: true", async () => {});

  it.skip("UPP-GUP-VIEW-OWN-07 — Standard | Blocked | View | isAllowed: true", async () => {});
});
