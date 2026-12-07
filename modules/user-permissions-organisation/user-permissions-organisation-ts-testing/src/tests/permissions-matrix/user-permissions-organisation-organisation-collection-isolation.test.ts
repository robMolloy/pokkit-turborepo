import { describe, it } from "vitest";
import { userPermissionsOrganisationMatrixTestsMetadata } from "./_userPermissionsOrganisationMatrixTestsMetadata";

/** Scaffold from organisations-collection-permissions.mdx and how-permissions-work.mdx */
const testSuiteName =
  userPermissionsOrganisationMatrixTestsMetadata.userPermissionsMatrixOrganisationsCollectionIsolation.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip(
    "UPP-ORG-CREATE-ISOLATION-01 — Reject create as approved organisation superadmin user",
    async () => {},
  );

  it.skip("UPP-ORG-CREATE-ISOLATION-02 — Reject create as approved organisation admin user", async () => {});

  it.skip(
    "UPP-ORG-UPDATE-ISOLATION-01 — Reject update as approved organisation superadmin user for a different organisation",
    async () => {},
  );

  it.skip("UPP-ORG-UPDATE-ISOLATION-02 — Reject update as approved organisation admin user", async () => {});

  it.skip(
    "UPP-ORG-DELETE-ISOLATION-01 — Reject delete as approved organisation superadmin user for a different organisation",
    async () => {},
  );

  it.skip("UPP-ORG-DELETE-ISOLATION-02 — Reject delete as approved organisation admin user", async () => {});
});