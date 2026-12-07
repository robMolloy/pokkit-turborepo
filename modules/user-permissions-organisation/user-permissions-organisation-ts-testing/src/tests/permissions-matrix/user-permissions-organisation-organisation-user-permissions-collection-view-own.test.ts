import { describe, it } from "vitest";
import { userPermissionsOrganisationMatrixTestsMetadata } from "./_userPermissionsOrganisationMatrixTestsMetadata";

/** Scaffold from organisation-user-permissions-collection-permissions.mdx (own record) */
const testSuiteName =
  userPermissionsOrganisationMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionViewOwn.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-OUP-VIEW-OWN-01 — Allow view as any organisation superadmin user", async () => {});

  it.skip("UPP-OUP-VIEW-OWN-02 — Allow view as any organisation admin user", async () => {});

  it.skip("UPP-OUP-VIEW-OWN-03 — Allow view as any organisation standard user", async () => {});
});