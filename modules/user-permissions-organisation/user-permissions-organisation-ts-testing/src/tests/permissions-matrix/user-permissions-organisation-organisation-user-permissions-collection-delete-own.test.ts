import { describe, it } from "vitest";
import { userPermissionsOrganisationMatrixTestsMetadata } from "./_userPermissionsOrganisationMatrixTestsMetadata";

/** Scaffold from organisation-user-permissions-collection-permissions.mdx (own record; self-protection) */
const testSuiteName =
  userPermissionsOrganisationMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionDeleteOwn.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-OUP-DELETE-OWN-01 — Reject delete as any organisation superadmin user", async () => {});

  it.skip("UPP-OUP-DELETE-OWN-02 — Reject delete as any organisation admin user", async () => {});

  it.skip("UPP-OUP-DELETE-OWN-03 — Reject delete as any organisation standard user", async () => {});
});