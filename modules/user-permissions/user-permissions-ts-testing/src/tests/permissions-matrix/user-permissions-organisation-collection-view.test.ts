import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationCollectionView.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-ORG-VIEW-GLOBAL-01 — Superadmin | Any | View | isAllowed: true", async () => {});

  it.skip("UPP-ORG-VIEW-GLOBAL-02 — Admin | Pending | View | isAllowed: false", async () => {});

  it.skip("UPP-ORG-VIEW-GLOBAL-03 — Admin | Approved | View | isAllowed: true", async () => {});

  it.skip("UPP-ORG-VIEW-GLOBAL-04 — Admin | Blocked | View | isAllowed: false", async () => {});

  it.skip("UPP-ORG-VIEW-GLOBAL-05 — Standard | Pending | View | isAllowed: false", async () => {});

  it.skip("UPP-ORG-VIEW-GLOBAL-06 — Standard | Approved | View | isAllowed: true", async () => {});

  it.skip("UPP-ORG-VIEW-GLOBAL-07 — Standard | Blocked | View | isAllowed: false", async () => {});

  it.skip("UPP-ORG-VIEW-MEMBER-01 — Admin | Pending | View | isAllowed: true", async () => {});

  it.skip("UPP-ORG-VIEW-MEMBER-02 — Admin | Approved | View | isAllowed: true", async () => {});

  it.skip("UPP-ORG-VIEW-MEMBER-03 — Admin | Blocked | View | isAllowed: true", async () => {});

  it.skip("UPP-ORG-VIEW-MEMBER-04 — Standard | Pending | View | isAllowed: false", async () => {});

  it.skip("UPP-ORG-VIEW-MEMBER-05 — Standard | Approved | View | isAllowed: true", async () => {});

  it.skip("UPP-ORG-VIEW-MEMBER-06 — Standard | Blocked | View | isAllowed: false", async () => {});
});
