import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionView.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-OUP-VIEW-GLOBAL-01 — Superadmin | Pending | View | isAllowed: false", async () => {});

  it.skip("UPP-OUP-VIEW-GLOBAL-02 — Superadmin | Approved | View | isAllowed: true", async () => {});

  it.skip("UPP-OUP-VIEW-GLOBAL-03 — Superadmin | Blocked | View | isAllowed: false", async () => {});

  it.skip("UPP-OUP-VIEW-GLOBAL-04 — Admin | Pending | View | isAllowed: false", async () => {});

  it.skip("UPP-OUP-VIEW-GLOBAL-05 — Admin | Approved | View | isAllowed: true", async () => {});

  it.skip("UPP-OUP-VIEW-GLOBAL-06 — Admin | Blocked | View | isAllowed: false", async () => {});

  it.skip("UPP-OUP-VIEW-GLOBAL-07 — Standard | Pending | View | isAllowed: false", async () => {});

  it.skip("UPP-OUP-VIEW-GLOBAL-08 — Standard | Approved | View | isAllowed: true", async () => {});

  it.skip("UPP-OUP-VIEW-GLOBAL-09 — Standard | Blocked | View | isAllowed: false", async () => {});

  it.skip("UPP-OUP-VIEW-MEMBER-01 — Admin | Pending | View | isAllowed: false", async () => {});

  it.skip("UPP-OUP-VIEW-MEMBER-02 — Admin | Approved | View | isAllowed: true", async () => {});

  it.skip("UPP-OUP-VIEW-MEMBER-03 — Admin | Blocked | View | isAllowed: false", async () => {});

  it.skip("UPP-OUP-VIEW-MEMBER-04 — Standard | Pending | View | isAllowed: false", async () => {});

  it.skip("UPP-OUP-VIEW-MEMBER-05 — Standard | Approved | View | isAllowed: true", async () => {});

  it.skip("UPP-OUP-VIEW-MEMBER-06 — Standard | Blocked | View | isAllowed: false", async () => {});

  it.skip("UPP-OUP-VIEW-NON-MEMBER-01 — Any | Any | View | isAllowed: false", async () => {});
});
