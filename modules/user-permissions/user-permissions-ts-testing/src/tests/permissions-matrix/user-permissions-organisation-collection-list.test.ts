import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationCollectionList.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-ORG-LIST-GLOBAL-01 — Superadmin | Any | List | isAllowed: true", async () => {});

  it.skip("UPP-ORG-LIST-GLOBAL-02 — Admin | Pending | List | isAllowed: false", async () => {});

  it.skip("UPP-ORG-LIST-GLOBAL-03 — Admin | Approved | List | isAllowed: true", async () => {});

  it.skip("UPP-ORG-LIST-GLOBAL-04 — Admin | Blocked | List | isAllowed: false", async () => {});

  it.skip("UPP-ORG-LIST-GLOBAL-05 — Standard | Pending | List | isAllowed: false", async () => {});

  it.skip("UPP-ORG-LIST-GLOBAL-06 — Standard | Approved | List | isAllowed: true", async () => {});

  it.skip("UPP-ORG-LIST-GLOBAL-07 — Standard | Blocked | List | isAllowed: false", async () => {});

  it.skip("UPP-ORG-LIST-MEMBER-01 — Admin | Pending | List | isAllowed: true", async () => {});

  it.skip("UPP-ORG-LIST-MEMBER-02 — Admin | Approved | List | isAllowed: true", async () => {});

  it.skip("UPP-ORG-LIST-MEMBER-03 — Admin | Blocked | List | isAllowed: true", async () => {});

  it.skip("UPP-ORG-LIST-MEMBER-04 — Standard | Pending | List | isAllowed: false", async () => {});

  it.skip("UPP-ORG-LIST-MEMBER-05 — Standard | Approved | List | isAllowed: true", async () => {});

  it.skip("UPP-ORG-LIST-MEMBER-06 — Standard | Blocked | List | isAllowed: false", async () => {});
});
