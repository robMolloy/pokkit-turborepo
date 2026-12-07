import { describe, it } from "vitest";
import { userPermissionsOrganisationMatrixTestsMetadata } from "./_userPermissionsOrganisationMatrixTestsMetadata";

/** Scaffold from organisation-user-permissions-collection-permissions.mdx (own record) */
const testSuiteName =
  userPermissionsOrganisationMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionListOwn.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-OUP-LIST-OWN-01 — Allow list as any organisation superadmin user", async () => {});

  it.skip("UPP-OUP-LIST-OWN-02 — Allow list as any organisation admin user", async () => {});

  it.skip("UPP-OUP-LIST-OWN-03 — Allow list as any organisation standard user", async () => {});
});