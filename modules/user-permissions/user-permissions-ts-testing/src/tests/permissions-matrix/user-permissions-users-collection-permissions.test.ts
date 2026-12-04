import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixUsersCollectionPermissions.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-USR-CREATE-PLANNED-01 — Superadmin | Pending | Create | isAllowed: true", async () => {});

  it.skip("UPP-USR-VIEW-PLANNED-01 — Superadmin | Pending | View | isAllowed: default", async () => {});

  it.skip("UPP-USR-LIST-PLANNED-01 — Superadmin | Pending | List | isAllowed: default", async () => {});

  it.skip("UPP-USR-UPDATE-PLANNED-01 — Superadmin | Pending | Update | isAllowed: true", async () => {});

  it.skip("UPP-USR-DELETE-PLANNED-01 — Superadmin | Pending | Delete | isAllowed: true", async () => {});

  it.skip("UPP-USR-CREATE-PLANNED-02 — Superadmin | Approved | Create | isAllowed: true", async () => {});

  it.skip("UPP-USR-VIEW-PLANNED-02 — Superadmin | Approved | View | isAllowed: default", async () => {});

  it.skip("UPP-USR-LIST-PLANNED-02 — Superadmin | Approved | List | isAllowed: default", async () => {});

  it.skip("UPP-USR-UPDATE-PLANNED-02 — Superadmin | Approved | Update | isAllowed: true", async () => {});

  it.skip("UPP-USR-DELETE-PLANNED-02 — Superadmin | Approved | Delete | isAllowed: true", async () => {});

  it.skip("UPP-USR-CREATE-PLANNED-03 — Superadmin | Blocked | Create | isAllowed: true", async () => {});

  it.skip("UPP-USR-VIEW-PLANNED-03 — Superadmin | Blocked | View | isAllowed: default", async () => {});

  it.skip("UPP-USR-LIST-PLANNED-03 — Superadmin | Blocked | List | isAllowed: default", async () => {});

  it.skip("UPP-USR-UPDATE-PLANNED-03 — Superadmin | Blocked | Update | isAllowed: true", async () => {});

  it.skip("UPP-USR-DELETE-PLANNED-03 — Superadmin | Blocked | Delete | isAllowed: true", async () => {});

  it.skip("UPP-USR-CREATE-PLANNED-04 — Admin | Any | Create | isAllowed: default", async () => {});

  it.skip("UPP-USR-VIEW-PLANNED-04 — Admin | Any | View | isAllowed: default", async () => {});

  it.skip("UPP-USR-LIST-PLANNED-04 — Admin | Any | List | isAllowed: default", async () => {});

  it.skip("UPP-USR-UPDATE-PLANNED-04 — Admin | Any | Update | isAllowed: default", async () => {});

  it.skip("UPP-USR-DELETE-PLANNED-04 — Admin | Any | Delete | isAllowed: default", async () => {});

  it.skip("UPP-USR-CREATE-PLANNED-05 — Standard | Any | Create | isAllowed: default", async () => {});

  it.skip("UPP-USR-VIEW-PLANNED-05 — Standard | Any | View | isAllowed: default", async () => {});

  it.skip("UPP-USR-LIST-PLANNED-05 — Standard | Any | List | isAllowed: default", async () => {});

  it.skip("UPP-USR-UPDATE-PLANNED-05 — Standard | Any | Update | isAllowed: default", async () => {});

  it.skip("UPP-USR-DELETE-PLANNED-05 — Standard | Any | Delete | isAllowed: default", async () => {});
});
