import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationCollectionUpdate.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-ORG-UPDATE-GLOBAL-01 — Superadmin | Any | Update | isAllowed: true", async () => {});

  it.skip("UPP-ORG-UPDATE-GLOBAL-02 — Admin | Pending | Update | isAllowed: false", async () => {});

  it.skip("UPP-ORG-UPDATE-GLOBAL-03 — Admin | Approved | Update | isAllowed: false", async () => {});

  it.skip("UPP-ORG-UPDATE-GLOBAL-04 — Admin | Blocked | Update | isAllowed: false", async () => {});

  it.skip("UPP-ORG-UPDATE-GLOBAL-05 — Standard | Pending | Update | isAllowed: false", async () => {});

  it.skip("UPP-ORG-UPDATE-GLOBAL-06 — Standard | Approved | Update | isAllowed: false", async () => {});

  it.skip("UPP-ORG-UPDATE-GLOBAL-07 — Standard | Blocked | Update | isAllowed: false", async () => {});

  it.skip("UPP-ORG-UPDATE-MEMBER-01 — Admin | Pending | Update | isAllowed: false", async () => {});

  it.skip("UPP-ORG-UPDATE-MEMBER-02 — Admin | Approved | Update | isAllowed: true", async () => {});

  it.skip("UPP-ORG-UPDATE-MEMBER-03 — Admin | Blocked | Update | isAllowed: false", async () => {});

  it.skip("UPP-ORG-UPDATE-MEMBER-04 — Standard | Pending | Update | isAllowed: false", async () => {});

  it.skip("UPP-ORG-UPDATE-MEMBER-05 — Standard | Approved | Update | isAllowed: false", async () => {});

  it.skip("UPP-ORG-UPDATE-MEMBER-06 — Standard | Blocked | Update | isAllowed: false", async () => {});
});
