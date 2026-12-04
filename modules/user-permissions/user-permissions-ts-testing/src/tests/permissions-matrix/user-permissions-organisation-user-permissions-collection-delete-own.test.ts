import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionDeleteOwn.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-OUP-DELETE-OWN-01 — Admin | Any | Delete | isAllowed: false", async () => {});

  it.skip("UPP-OUP-DELETE-OWN-02 — Standard | Any | Delete | isAllowed: false", async () => {});
});
