import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationCollectionIsolation.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-ORG-CREATE-ISOLATION-01 — Organisation Admin | Approved | Create | isAllowed: false", async () => {});

  it.skip("UPP-ORG-UPDATE-ISOLATION-01 — Organisation Admin | Approved | Update | isAllowed: false", async () => {});

  it.skip("UPP-ORG-DELETE-ISOLATION-01 — Organisation Admin | Approved | Delete | isAllowed: false", async () => {});
});
