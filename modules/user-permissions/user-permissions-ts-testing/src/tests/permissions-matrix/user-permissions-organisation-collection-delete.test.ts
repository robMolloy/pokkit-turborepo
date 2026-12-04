import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationCollectionDelete.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-ORG-DELETE-GLOBAL-01 — Superadmin | Any | Delete | isAllowed: true", async () => {});

  it.skip("UPP-ORG-DELETE-GLOBAL-02 — Admin | Pending | Delete | isAllowed: false", async () => {});

  it.skip("UPP-ORG-DELETE-GLOBAL-03 — Admin | Approved | Delete | isAllowed: false", async () => {});

  it.skip("UPP-ORG-DELETE-GLOBAL-04 — Admin | Blocked | Delete | isAllowed: false", async () => {});

  it.skip("UPP-ORG-DELETE-GLOBAL-05 — Standard | Pending | Delete | isAllowed: false", async () => {});

  it.skip("UPP-ORG-DELETE-GLOBAL-06 — Standard | Approved | Delete | isAllowed: false", async () => {});

  it.skip("UPP-ORG-DELETE-GLOBAL-07 — Standard | Blocked | Delete | isAllowed: false", async () => {});

  it.skip("UPP-ORG-DELETE-MEMBER-01 — Admin | Pending | Delete | isAllowed: false", async () => {});

  it.skip("UPP-ORG-DELETE-MEMBER-02 — Admin | Approved | Delete | isAllowed: true", async () => {});

  it.skip("UPP-ORG-DELETE-MEMBER-03 — Admin | Blocked | Delete | isAllowed: false", async () => {});

  it.skip("UPP-ORG-DELETE-MEMBER-04 — Standard | Pending | Delete | isAllowed: false", async () => {});

  it.skip("UPP-ORG-DELETE-MEMBER-05 — Standard | Approved | Delete | isAllowed: false", async () => {});

  it.skip("UPP-ORG-DELETE-MEMBER-06 — Standard | Blocked | Delete | isAllowed: false", async () => {});
});
