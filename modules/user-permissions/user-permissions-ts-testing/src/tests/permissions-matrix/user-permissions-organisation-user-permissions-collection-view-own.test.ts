import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionViewOwn.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("Allow view as any organisation admin user", async () => {});

  it.skip("Allow view as any organisation standard user", async () => {});
});
