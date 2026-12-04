import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationCollectionCreate.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-ORG-CREATE-GLOBAL-01 — Superadmin | Any | Create | isAllowed: true", async () => {});

  it.skip("UPP-ORG-CREATE-GLOBAL-02 — Admin | Pending | Create | isAllowed: false", async () => {});

  it.skip("UPP-ORG-CREATE-GLOBAL-03 — Admin | Approved | Create | isAllowed: false", async () => {});

  it.skip("UPP-ORG-CREATE-GLOBAL-04 — Admin | Blocked | Create | isAllowed: false", async () => {});

  it.skip("UPP-ORG-CREATE-GLOBAL-05 — Standard | Pending | Create | isAllowed: false", async () => {});

  it.skip("UPP-ORG-CREATE-GLOBAL-06 — Standard | Approved | Create | isAllowed: false", async () => {});

  it.skip("UPP-ORG-CREATE-GLOBAL-07 — Standard | Blocked | Create | isAllowed: false", async () => {});

  it.skip("UPP-ORG-CREATE-MEMBER-01 — Admin | Pending | Create | isAllowed: n/a", async () => {});

  it.skip("UPP-ORG-CREATE-MEMBER-02 — Admin | Approved | Create | isAllowed: n/a", async () => {});

  it.skip("UPP-ORG-CREATE-MEMBER-03 — Admin | Blocked | Create | isAllowed: n/a", async () => {});

  it.skip("UPP-ORG-CREATE-MEMBER-04 — Standard | Pending | Create | isAllowed: n/a", async () => {});

  it.skip("UPP-ORG-CREATE-MEMBER-05 — Standard | Approved | Create | isAllowed: n/a", async () => {});

  it.skip("UPP-ORG-CREATE-MEMBER-06 — Standard | Blocked | Create | isAllowed: n/a", async () => {});
});
