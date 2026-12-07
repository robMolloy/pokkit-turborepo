import { describe, it } from "vitest";
import { userPermissionsOrganisationMatrixTestsMetadata } from "./_userPermissionsOrganisationMatrixTestsMetadata";

/** Scaffold from organisations-collection-permissions.mdx */
const testSuiteName =
  userPermissionsOrganisationMatrixTestsMetadata.userPermissionsMatrixOrganisationsCollectionUpdate.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-ORG-UPDATE-GLOBAL-01 — Reject update as approved global superadmin user", async () => {});

  it.skip("UPP-ORG-UPDATE-GLOBAL-02 — Reject update as pending global superadmin user", async () => {});

  it.skip("UPP-ORG-UPDATE-GLOBAL-03 — Reject update as blocked global superadmin user", async () => {});

  it.skip("UPP-ORG-UPDATE-GLOBAL-04 — Reject update as pending global admin user", async () => {});

  it.skip("UPP-ORG-UPDATE-GLOBAL-05 — Reject update as approved global admin user", async () => {});

  it.skip("UPP-ORG-UPDATE-GLOBAL-06 — Reject update as blocked global admin user", async () => {});

  it.skip("UPP-ORG-UPDATE-GLOBAL-07 — Reject update as pending global standard user", async () => {});

  it.skip("UPP-ORG-UPDATE-GLOBAL-08 — Reject update as approved global standard user", async () => {});

  it.skip("UPP-ORG-UPDATE-GLOBAL-09 — Reject update as blocked global standard user", async () => {});

  it.skip("UPP-ORG-UPDATE-MEMBER-01 — Reject update as pending organisation superadmin user", async () => {});

  it.skip("UPP-ORG-UPDATE-MEMBER-02 — Allow update as approved organisation superadmin user", async () => {});

  it.skip("UPP-ORG-UPDATE-MEMBER-03 — Reject update as blocked organisation superadmin user", async () => {});

  it.skip("UPP-ORG-UPDATE-MEMBER-04 — Reject update as pending organisation admin user", async () => {});

  it.skip("UPP-ORG-UPDATE-MEMBER-05 — Reject update as approved organisation admin user", async () => {});

  it.skip("UPP-ORG-UPDATE-MEMBER-06 — Reject update as blocked organisation admin user", async () => {});

  it.skip("UPP-ORG-UPDATE-MEMBER-07 — Reject update as pending organisation standard user", async () => {});

  it.skip("UPP-ORG-UPDATE-MEMBER-08 — Reject update as approved organisation standard user", async () => {});

  it.skip("UPP-ORG-UPDATE-MEMBER-09 — Reject update as blocked organisation standard user", async () => {});
});