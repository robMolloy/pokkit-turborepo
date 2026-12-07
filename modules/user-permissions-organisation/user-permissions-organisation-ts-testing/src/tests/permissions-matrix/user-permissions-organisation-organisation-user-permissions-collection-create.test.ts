import { describe, it } from "vitest";
import { userPermissionsOrganisationMatrixTestsMetadata } from "./_userPermissionsOrganisationMatrixTestsMetadata";

/** Scaffold from organisation-user-permissions-collection-permissions.mdx (other user's record) */
const testSuiteName =
  userPermissionsOrganisationMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionCreate.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-OUP-CREATE-OTHER-01 — Reject create as pending organisation superadmin user", async () => {});

  it.skip("UPP-OUP-CREATE-OTHER-02 — Allow create as approved organisation superadmin user", async () => {});

  it.skip("UPP-OUP-CREATE-OTHER-03 — Reject create as blocked organisation superadmin user", async () => {});

  it.skip("UPP-OUP-CREATE-OTHER-04 — Reject create as pending organisation admin user", async () => {});

  it.skip("UPP-OUP-CREATE-OTHER-05 — Reject create as approved organisation admin user", async () => {});

  it.skip("UPP-OUP-CREATE-OTHER-06 — Reject create as blocked organisation admin user", async () => {});

  it.skip("UPP-OUP-CREATE-OTHER-07 — Reject create as pending organisation standard user", async () => {});

  it.skip("UPP-OUP-CREATE-OTHER-08 — Reject create as approved organisation standard user", async () => {});

  it.skip("UPP-OUP-CREATE-OTHER-09 — Reject create as blocked organisation standard user", async () => {});

  it.skip(
    "UPP-OUP-CREATE-NON-MEMBER-01 — Reject create as approved global user with no organisation membership",
    async () => {},
  );
});