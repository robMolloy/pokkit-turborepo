import { describe, it } from "vitest";
import { userPermissionsOrganisationMatrixTestsMetadata } from "./_userPermissionsOrganisationMatrixTestsMetadata";

/** Scaffold from organisation-user-permissions-collection-permissions.mdx (creating own initial record) */
const testSuiteName =
  userPermissionsOrganisationMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionCreateOwn.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-OUP-CREATE-OWN-01 — Allow create as approved global superadmin user", async () => {});

  it.skip("UPP-OUP-CREATE-OWN-02 — Allow create as approved global admin user", async () => {});

  it.skip("UPP-OUP-CREATE-OWN-03 — Allow create as approved global standard user", async () => {});

  it.skip("UPP-OUP-CREATE-OWN-04 — Reject create as pending global superadmin user", async () => {});

  it.skip("UPP-OUP-CREATE-OWN-05 — Reject create as blocked global superadmin user", async () => {});

  it.skip("UPP-OUP-CREATE-OWN-06 — Reject create as pending global admin user", async () => {});

  it.skip("UPP-OUP-CREATE-OWN-07 — Reject create as blocked global admin user", async () => {});

  it.skip("UPP-OUP-CREATE-OWN-08 — Reject create as pending global standard user", async () => {});

  it.skip("UPP-OUP-CREATE-OWN-09 — Reject create as blocked global standard user", async () => {});

  it.skip(
    "UPP-OUP-CREATE-OWN-10 — Reject create for another user as approved global superadmin user",
    async () => {},
  );

  it.skip(
    "UPP-OUP-CREATE-OWN-11 — Reject create with non-standard role or non-pending status as approved global user",
    async () => {},
  );
});