import { describe, it } from "vitest";
import { userPermissionsOrganisationMatrixTestsMetadata } from "./_userPermissionsOrganisationMatrixTestsMetadata";

/** Scaffold from organisation-user-permissions-collection-permissions.mdx (other user's record) */
const testSuiteName =
  userPermissionsOrganisationMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionUpdate.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-OUP-UPDATE-OTHER-01 — Reject update as pending organisation superadmin user", async () => {});

  it.skip("UPP-OUP-UPDATE-OTHER-02 — Allow update as approved organisation superadmin user", async () => {});

  it.skip("UPP-OUP-UPDATE-OTHER-03 — Reject update as blocked organisation superadmin user", async () => {});

  it.skip("UPP-OUP-UPDATE-OTHER-04 — Reject update as pending organisation admin user", async () => {});

  it.skip("UPP-OUP-UPDATE-OTHER-05 — Reject update as approved organisation admin user", async () => {});

  it.skip("UPP-OUP-UPDATE-OTHER-06 — Reject update as blocked organisation admin user", async () => {});

  it.skip("UPP-OUP-UPDATE-OTHER-07 — Reject update as pending organisation standard user", async () => {});

  it.skip("UPP-OUP-UPDATE-OTHER-08 — Reject update as approved organisation standard user", async () => {});

  it.skip("UPP-OUP-UPDATE-OTHER-09 — Reject update as blocked organisation standard user", async () => {});

  it.skip(
    "UPP-OUP-UPDATE-NON-MEMBER-01 — Reject update as approved global user with no organisation membership",
    async () => {},
  );

  it.skip(
    "UPP-OUP-UPDATE-ISOLATION-01 — Reject update as approved organisation superadmin user for another organisation's record",
    async () => {},
  );

  it.skip(
    "UPP-OUP-UPDATE-IDENTITY-LOCK-01 — Reject update when userId or organisationId would change on organisation user permission",
    async () => {},
  );
});