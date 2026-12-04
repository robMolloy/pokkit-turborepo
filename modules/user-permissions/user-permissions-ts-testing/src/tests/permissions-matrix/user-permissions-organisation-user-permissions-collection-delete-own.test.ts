import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionDeleteOwn.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("Reject delete as any organisation admin user", async () => {});

  it.skip("Reject delete as any organisation standard user", async () => {});
});
