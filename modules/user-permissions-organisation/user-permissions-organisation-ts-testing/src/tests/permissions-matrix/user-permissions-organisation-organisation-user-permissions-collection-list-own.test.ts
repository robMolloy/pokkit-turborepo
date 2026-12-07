import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from organisation-user-permissions-collection-permissions.mdx (own record) */
const testSuiteName =
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionListOwn.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-OUP-LIST-OWN-01 — Allow list as any organisation superadmin user", async () => {});

  it.skip("UPP-OUP-LIST-OWN-02 — Allow list as any organisation admin user", async () => {});

  it.skip("UPP-OUP-LIST-OWN-03 — Allow list as any organisation standard user", async () => {});
});