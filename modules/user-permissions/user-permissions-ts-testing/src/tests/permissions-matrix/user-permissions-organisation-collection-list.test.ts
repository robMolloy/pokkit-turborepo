import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from permission matrices in user-permissions-docs */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationCollectionList.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-ORG-LIST-GLOBAL-01 — Reject list as pending superadmin user", async () => {});

  it.skip("UPP-ORG-LIST-GLOBAL-02 — Allow list as approved superadmin user", async () => {});

  it.skip("UPP-ORG-LIST-GLOBAL-03 — Reject list as blocked superadmin user", async () => {});

  it.skip("UPP-ORG-LIST-GLOBAL-04 — Reject list as pending global admin user", async () => {});

  it.skip("UPP-ORG-LIST-GLOBAL-05 — Allow list as approved global admin user", async () => {});

  it.skip("UPP-ORG-LIST-GLOBAL-06 — Reject list as blocked global admin user", async () => {});

  it.skip("UPP-ORG-LIST-GLOBAL-07 — Reject list as pending global standard user", async () => {});

  it.skip("UPP-ORG-LIST-GLOBAL-08 — Allow list as approved global standard user", async () => {});

  it.skip("UPP-ORG-LIST-GLOBAL-09 — Reject list as blocked global standard user", async () => {});

  it.skip("UPP-ORG-LIST-MEMBER-01 — Reject list as pending organisation admin user", async () => {});

  it.skip("UPP-ORG-LIST-MEMBER-02 — Allow list as approved organisation admin user", async () => {});

  it.skip("UPP-ORG-LIST-MEMBER-03 — Reject list as blocked organisation admin user", async () => {});

  it.skip("UPP-ORG-LIST-MEMBER-04 — Reject list as pending organisation standard user", async () => {});

  it.skip("UPP-ORG-LIST-MEMBER-05 — Allow list as approved organisation standard user", async () => {});

  it.skip("UPP-ORG-LIST-MEMBER-06 — Reject list as blocked organisation standard user", async () => {});
});