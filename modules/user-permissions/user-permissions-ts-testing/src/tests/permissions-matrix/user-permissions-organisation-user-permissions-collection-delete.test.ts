import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionDelete.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-OUP-DELETE-GLOBAL-01 — Superadmin | Pending | Delete | isAllowed: false", async () => {});

  it.skip("UPP-OUP-DELETE-GLOBAL-02 — Superadmin | Approved | Delete | isAllowed: true", async () => {});

  it.skip("UPP-OUP-DELETE-GLOBAL-03 — Superadmin | Blocked | Delete | isAllowed: false", async () => {});

  it.skip("UPP-OUP-DELETE-GLOBAL-04 — Admin | Pending | Delete | isAllowed: false", async () => {});

  it.skip("UPP-OUP-DELETE-GLOBAL-05 — Admin | Approved | Delete | isAllowed: false", async () => {});

  it.skip("UPP-OUP-DELETE-GLOBAL-06 — Admin | Blocked | Delete | isAllowed: false", async () => {});

  it.skip("UPP-OUP-DELETE-GLOBAL-07 — Standard | Pending | Delete | isAllowed: false", async () => {});

  it.skip("UPP-OUP-DELETE-GLOBAL-08 — Standard | Approved | Delete | isAllowed: false", async () => {});

  it.skip("UPP-OUP-DELETE-GLOBAL-09 — Standard | Blocked | Delete | isAllowed: false", async () => {});

  it.skip("UPP-OUP-DELETE-MEMBER-01 — Admin | Pending | Delete | isAllowed: false", async () => {});

  it.skip("UPP-OUP-DELETE-MEMBER-02 — Admin | Approved | Delete | isAllowed: true", async () => {});

  it.skip("UPP-OUP-DELETE-MEMBER-03 — Admin | Blocked | Delete | isAllowed: false", async () => {});

  it.skip("UPP-OUP-DELETE-MEMBER-04 — Standard | Pending | Delete | isAllowed: false", async () => {});

  it.skip("UPP-OUP-DELETE-MEMBER-05 — Standard | Approved | Delete | isAllowed: false", async () => {});

  it.skip("UPP-OUP-DELETE-MEMBER-06 — Standard | Blocked | Delete | isAllowed: false", async () => {});

  it.skip("UPP-OUP-DELETE-NON-MEMBER-01 — Any | Any | Delete | isAllowed: false", async () => {});
});
