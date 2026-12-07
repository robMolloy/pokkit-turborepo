import { describe, it } from "vitest";
import { userPermissionsOrganisationMatrixTestsMetadata } from "./_userPermissionsOrganisationMatrixTestsMetadata";

/** Scaffold from organisations-collection-permissions.mdx */
const testSuiteName =
  userPermissionsOrganisationMatrixTestsMetadata.userPermissionsMatrixOrganisationsCollectionView.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-ORG-VIEW-GLOBAL-01 — Allow view as approved global superadmin user", async () => {});

  it.skip("UPP-ORG-VIEW-GLOBAL-02 — Reject view as pending global superadmin user", async () => {});

  it.skip("UPP-ORG-VIEW-GLOBAL-03 — Reject view as blocked global superadmin user", async () => {});

  it.skip("UPP-ORG-VIEW-GLOBAL-04 — Reject view as pending global admin user", async () => {});

  it.skip("UPP-ORG-VIEW-GLOBAL-05 — Allow view as approved global admin user", async () => {});

  it.skip("UPP-ORG-VIEW-GLOBAL-06 — Reject view as blocked global admin user", async () => {});

  it.skip("UPP-ORG-VIEW-GLOBAL-07 — Reject view as pending global standard user", async () => {});

  it.skip("UPP-ORG-VIEW-GLOBAL-08 — Allow view as approved global standard user", async () => {});

  it.skip("UPP-ORG-VIEW-GLOBAL-09 — Reject view as blocked global standard user", async () => {});

  it.skip("UPP-ORG-VIEW-MEMBER-01 — Reject view as pending organisation superadmin user", async () => {});

  it.skip("UPP-ORG-VIEW-MEMBER-02 — Allow view as approved organisation superadmin user", async () => {});

  it.skip("UPP-ORG-VIEW-MEMBER-03 — Reject view as blocked organisation superadmin user", async () => {});

  it.skip("UPP-ORG-VIEW-MEMBER-04 — Reject view as pending organisation admin user", async () => {});

  it.skip("UPP-ORG-VIEW-MEMBER-05 — Allow view as approved organisation admin user", async () => {});

  it.skip("UPP-ORG-VIEW-MEMBER-06 — Reject view as blocked organisation admin user", async () => {});

  it.skip("UPP-ORG-VIEW-MEMBER-07 — Reject view as pending organisation standard user", async () => {});

  it.skip("UPP-ORG-VIEW-MEMBER-08 — Allow view as approved organisation standard user", async () => {});

  it.skip("UPP-ORG-VIEW-MEMBER-09 — Reject view as blocked organisation standard user", async () => {});
});