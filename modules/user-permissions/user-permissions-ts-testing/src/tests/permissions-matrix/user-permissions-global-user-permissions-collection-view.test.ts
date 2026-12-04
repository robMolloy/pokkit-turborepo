import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionView.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-GUP-VIEW-OTHER-01 — Superadmin | Any | View | isAllowed: true", async () => {});

  it.skip("UPP-GUP-VIEW-OTHER-02 — Admin | Pending | View | isAllowed: false", async () => {});

  it.skip("UPP-GUP-VIEW-OTHER-03 — Admin | Approved | View | isAllowed: true", async () => {});

  it.skip("UPP-GUP-VIEW-OTHER-04 — Admin | Blocked | View | isAllowed: false", async () => {});

  it.skip("UPP-GUP-VIEW-OTHER-05 — Standard | Pending | View | isAllowed: false", async () => {});

  it.skip("UPP-GUP-VIEW-OTHER-06 — Standard | Approved | View | isAllowed: true", async () => {});

  it.skip("UPP-GUP-VIEW-OTHER-07 — Standard | Blocked | View | isAllowed: false", async () => {});
});
