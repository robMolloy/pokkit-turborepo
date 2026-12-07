import { describe, it } from "vitest";
import { userPermissionsOrganisationMatrixTestsMetadata } from "./_userPermissionsOrganisationMatrixTestsMetadata";

/** Scaffold from organisations-collection-permissions.mdx */
const testSuiteName =
  userPermissionsOrganisationMatrixTestsMetadata.userPermissionsMatrixOrganisationsCollectionList.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-ORG-LIST-GLOBAL-01 — Allow list as approved global superadmin user", async () => {});

  it.skip("UPP-ORG-LIST-GLOBAL-02 — Reject list as pending global superadmin user", async () => {});

  it.skip("UPP-ORG-LIST-GLOBAL-03 — Reject list as blocked global superadmin user", async () => {});

  it.skip("UPP-ORG-LIST-GLOBAL-04 — Reject list as pending global admin user", async () => {});

  it.skip("UPP-ORG-LIST-GLOBAL-05 — Allow list as approved global admin user", async () => {});

  it.skip("UPP-ORG-LIST-GLOBAL-06 — Reject list as blocked global admin user", async () => {});

  it.skip("UPP-ORG-LIST-GLOBAL-07 — Reject list as pending global standard user", async () => {});

  it.skip("UPP-ORG-LIST-GLOBAL-08 — Allow list as approved global standard user", async () => {});

  it.skip("UPP-ORG-LIST-GLOBAL-09 — Reject list as blocked global standard user", async () => {});

  it.skip("UPP-ORG-LIST-MEMBER-01 — Reject list as pending organisation superadmin user", async () => {});

  it.skip("UPP-ORG-LIST-MEMBER-02 — Allow list as approved organisation superadmin user", async () => {});

  it.skip("UPP-ORG-LIST-MEMBER-03 — Reject list as blocked organisation superadmin user", async () => {});

  it.skip("UPP-ORG-LIST-MEMBER-04 — Reject list as pending organisation admin user", async () => {});

  it.skip("UPP-ORG-LIST-MEMBER-05 — Allow list as approved organisation admin user", async () => {});

  it.skip("UPP-ORG-LIST-MEMBER-06 — Reject list as blocked organisation admin user", async () => {});

  it.skip("UPP-ORG-LIST-MEMBER-07 — Reject list as pending organisation standard user", async () => {});

  it.skip("UPP-ORG-LIST-MEMBER-08 — Allow list as approved organisation standard user", async () => {});

  it.skip("UPP-ORG-LIST-MEMBER-09 — Reject list as blocked organisation standard user", async () => {});
});