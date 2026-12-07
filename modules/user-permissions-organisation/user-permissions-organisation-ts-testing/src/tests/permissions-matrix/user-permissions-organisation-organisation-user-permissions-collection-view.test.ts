import { describe, it } from "vitest";
import { userPermissionsOrganisationMatrixTestsMetadata } from "./_userPermissionsOrganisationMatrixTestsMetadata";

/** Scaffold from organisation-user-permissions-collection-permissions.mdx (other user's record) */
const testSuiteName =
  userPermissionsOrganisationMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionView.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-OUP-VIEW-OTHER-01 — Reject view as pending organisation superadmin user", async () => {});

  it.skip("UPP-OUP-VIEW-OTHER-02 — Allow view as approved organisation superadmin user", async () => {});

  it.skip("UPP-OUP-VIEW-OTHER-03 — Reject view as blocked organisation superadmin user", async () => {});

  it.skip("UPP-OUP-VIEW-OTHER-04 — Reject view as pending organisation admin user", async () => {});

  it.skip("UPP-OUP-VIEW-OTHER-05 — Allow view as approved organisation admin user", async () => {});

  it.skip("UPP-OUP-VIEW-OTHER-06 — Reject view as blocked organisation admin user", async () => {});

  it.skip("UPP-OUP-VIEW-OTHER-07 — Reject view as pending organisation standard user", async () => {});

  it.skip("UPP-OUP-VIEW-OTHER-08 — Allow view as approved organisation standard user", async () => {});

  it.skip("UPP-OUP-VIEW-OTHER-09 — Reject view as blocked organisation standard user", async () => {});

  it.skip(
    "UPP-OUP-VIEW-NON-MEMBER-01 — Reject view as approved global user with no organisation membership",
    async () => {},
  );
});