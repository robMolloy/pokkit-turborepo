import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionCreate.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-OUP-CREATE-GLOBAL-01 — Superadmin | Pending | Create | isAllowed: false", async () => {});

  it.skip("UPP-OUP-CREATE-GLOBAL-02 — Superadmin | Approved | Create | isAllowed: true", async () => {});

  it.skip("UPP-OUP-CREATE-GLOBAL-03 — Superadmin | Blocked | Create | isAllowed: false", async () => {});

  it.skip("UPP-OUP-CREATE-GLOBAL-04 — Admin | Pending | Create | isAllowed: false", async () => {});

  it.skip("UPP-OUP-CREATE-GLOBAL-05 — Admin | Approved | Create | isAllowed: false", async () => {});

  it.skip("UPP-OUP-CREATE-GLOBAL-06 — Admin | Blocked | Create | isAllowed: false", async () => {});

  it.skip("UPP-OUP-CREATE-GLOBAL-07 — Standard | Pending | Create | isAllowed: false", async () => {});

  it.skip("UPP-OUP-CREATE-GLOBAL-08 — Standard | Approved | Create | isAllowed: false", async () => {});

  it.skip("UPP-OUP-CREATE-GLOBAL-09 — Standard | Blocked | Create | isAllowed: false", async () => {});

  it.skip("UPP-OUP-CREATE-MEMBER-01 — Admin | Pending | Create | isAllowed: false", async () => {});

  it.skip("UPP-OUP-CREATE-MEMBER-02 — Admin | Approved | Create | isAllowed: true", async () => {});

  it.skip("UPP-OUP-CREATE-MEMBER-03 — Admin | Blocked | Create | isAllowed: false", async () => {});

  it.skip("UPP-OUP-CREATE-MEMBER-04 — Standard | Pending | Create | isAllowed: false", async () => {});

  it.skip("UPP-OUP-CREATE-MEMBER-05 — Standard | Approved | Create | isAllowed: false", async () => {});

  it.skip("UPP-OUP-CREATE-MEMBER-06 — Standard | Blocked | Create | isAllowed: false", async () => {});

  it.skip("UPP-OUP-CREATE-NON-MEMBER-01 — Any | Any | Create | isAllowed: false", async () => {});
});
