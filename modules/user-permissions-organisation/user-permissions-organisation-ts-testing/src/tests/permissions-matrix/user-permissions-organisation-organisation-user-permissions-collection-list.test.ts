import { describe, it } from "vitest";
import { userPermissionsOrganisationMatrixTestsMetadata } from "./_userPermissionsOrganisationMatrixTestsMetadata";

/** Scaffold from organisation-user-permissions-collection-permissions.mdx (other user's record) */
const testSuiteName =
  userPermissionsOrganisationMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionList.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-OUP-LIST-OTHER-01 — Reject list as pending organisation superadmin user", async () => {});

  it.skip("UPP-OUP-LIST-OTHER-02 — Allow list as approved organisation superadmin user", async () => {});

  it.skip("UPP-OUP-LIST-OTHER-03 — Reject list as blocked organisation superadmin user", async () => {});

  it.skip("UPP-OUP-LIST-OTHER-04 — Reject list as pending organisation admin user", async () => {});

  it.skip("UPP-OUP-LIST-OTHER-05 — Allow list as approved organisation admin user", async () => {});

  it.skip("UPP-OUP-LIST-OTHER-06 — Reject list as blocked organisation admin user", async () => {});

  it.skip("UPP-OUP-LIST-OTHER-07 — Reject list as pending organisation standard user", async () => {});

  it.skip("UPP-OUP-LIST-OTHER-08 — Allow list as approved organisation standard user", async () => {});

  it.skip("UPP-OUP-LIST-OTHER-09 — Reject list as blocked organisation standard user", async () => {});

  it.skip(
    "UPP-OUP-LIST-NON-MEMBER-01 — Reject list as approved global user with no organisation membership",
    async () => {},
  );
});