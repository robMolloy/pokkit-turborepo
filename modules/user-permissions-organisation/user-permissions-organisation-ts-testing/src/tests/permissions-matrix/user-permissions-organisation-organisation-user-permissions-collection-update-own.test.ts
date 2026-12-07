import { describe, it } from "vitest";
import { userPermissionsOrganisationMatrixTestsMetadata } from "./_userPermissionsOrganisationMatrixTestsMetadata";

/** Scaffold from organisation-user-permissions-collection-permissions.mdx (own record; self-protection) */
const testSuiteName =
  userPermissionsOrganisationMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionUpdateOwn.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-OUP-UPDATE-OWN-01 — Reject update as any organisation superadmin user", async () => {});

  it.skip("UPP-OUP-UPDATE-OWN-02 — Reject update as any organisation admin user", async () => {});

  it.skip("UPP-OUP-UPDATE-OWN-03 — Reject update as any organisation standard user", async () => {});
});