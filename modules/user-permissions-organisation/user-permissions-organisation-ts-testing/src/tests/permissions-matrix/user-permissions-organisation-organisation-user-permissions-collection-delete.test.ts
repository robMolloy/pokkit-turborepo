import { describe, it } from "vitest";
import { userPermissionsOrganisationMatrixTestsMetadata } from "./_userPermissionsOrganisationMatrixTestsMetadata";

/** Scaffold from organisation-user-permissions-collection-permissions.mdx (other user's record) */
const testSuiteName =
  userPermissionsOrganisationMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionDelete.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-OUP-DELETE-OTHER-01 — Reject delete as pending organisation superadmin user", async () => {});

  it.skip("UPP-OUP-DELETE-OTHER-02 — Allow delete as approved organisation superadmin user", async () => {});

  it.skip("UPP-OUP-DELETE-OTHER-03 — Reject delete as blocked organisation superadmin user", async () => {});

  it.skip("UPP-OUP-DELETE-OTHER-04 — Reject delete as pending organisation admin user", async () => {});

  it.skip("UPP-OUP-DELETE-OTHER-05 — Reject delete as approved organisation admin user", async () => {});

  it.skip("UPP-OUP-DELETE-OTHER-06 — Reject delete as blocked organisation admin user", async () => {});

  it.skip("UPP-OUP-DELETE-OTHER-07 — Reject delete as pending organisation standard user", async () => {});

  it.skip("UPP-OUP-DELETE-OTHER-08 — Reject delete as approved organisation standard user", async () => {});

  it.skip("UPP-OUP-DELETE-OTHER-09 — Reject delete as blocked organisation standard user", async () => {});

  it.skip(
    "UPP-OUP-DELETE-NON-MEMBER-01 — Reject delete as approved global user with no organisation membership",
    async () => {},
  );

  it.skip(
    "UPP-OUP-DELETE-ISOLATION-01 — Reject delete as approved organisation superadmin user for another organisation's record",
    async () => {},
  );
});