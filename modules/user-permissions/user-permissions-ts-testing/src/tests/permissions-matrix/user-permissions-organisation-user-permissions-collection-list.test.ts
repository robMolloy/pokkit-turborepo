import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionList.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-OUP-LIST-GLOBAL-01 — Superadmin | Pending | List | isAllowed: false", async () => {});

  it.skip("UPP-OUP-LIST-GLOBAL-02 — Superadmin | Approved | List | isAllowed: true", async () => {});

  it.skip("UPP-OUP-LIST-GLOBAL-03 — Superadmin | Blocked | List | isAllowed: false", async () => {});

  it.skip("UPP-OUP-LIST-GLOBAL-04 — Admin | Pending | List | isAllowed: false", async () => {});

  it.skip("UPP-OUP-LIST-GLOBAL-05 — Admin | Approved | List | isAllowed: true", async () => {});

  it.skip("UPP-OUP-LIST-GLOBAL-06 — Admin | Blocked | List | isAllowed: false", async () => {});

  it.skip("UPP-OUP-LIST-GLOBAL-07 — Standard | Pending | List | isAllowed: false", async () => {});

  it.skip("UPP-OUP-LIST-GLOBAL-08 — Standard | Approved | List | isAllowed: true", async () => {});

  it.skip("UPP-OUP-LIST-GLOBAL-09 — Standard | Blocked | List | isAllowed: false", async () => {});

  it.skip("UPP-OUP-LIST-MEMBER-01 — Admin | Pending | List | isAllowed: false", async () => {});

  it.skip("UPP-OUP-LIST-MEMBER-02 — Admin | Approved | List | isAllowed: true", async () => {});

  it.skip("UPP-OUP-LIST-MEMBER-03 — Admin | Blocked | List | isAllowed: false", async () => {});

  it.skip("UPP-OUP-LIST-MEMBER-04 — Standard | Pending | List | isAllowed: false", async () => {});

  it.skip("UPP-OUP-LIST-MEMBER-05 — Standard | Approved | List | isAllowed: true", async () => {});

  it.skip("UPP-OUP-LIST-MEMBER-06 — Standard | Blocked | List | isAllowed: false", async () => {});

  it.skip("UPP-OUP-LIST-NON-MEMBER-01 — Any | Any | List | isAllowed: false", async () => {});
});
