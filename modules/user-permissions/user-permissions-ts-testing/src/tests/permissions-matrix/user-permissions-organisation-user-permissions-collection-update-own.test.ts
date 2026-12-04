import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionUpdateOwn.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-OUP-UPDATE-OWN-01 — Admin | Any | Update | isAllowed: false", async () => {});

  it.skip("UPP-OUP-UPDATE-OWN-02 — Standard | Any | Update | isAllowed: false", async () => {});
});
