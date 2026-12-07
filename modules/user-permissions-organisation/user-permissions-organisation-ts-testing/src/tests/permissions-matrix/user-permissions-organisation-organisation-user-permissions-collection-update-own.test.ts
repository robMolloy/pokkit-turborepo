import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from organisation-user-permissions-collection-permissions.mdx (own record; self-protection) */
const testSuiteName =
  userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionUpdateOwn.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-OUP-UPDATE-OWN-01 — Reject update as any organisation superadmin user", async () => {});

  it.skip("UPP-OUP-UPDATE-OWN-02 — Reject update as any organisation admin user", async () => {});

  it.skip("UPP-OUP-UPDATE-OWN-03 — Reject update as any organisation standard user", async () => {});
});