import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from permission matrices in user-permissions-docs */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationCollectionCreate.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-ORG-CREATE-GLOBAL-01 — Reject create as pending superadmin user", async () => {});

  it.skip("UPP-ORG-CREATE-GLOBAL-02 — Allow create as approved superadmin user", async () => {});

  it.skip("UPP-ORG-CREATE-GLOBAL-03 — Reject create as blocked superadmin user", async () => {});

  it.skip("UPP-ORG-CREATE-GLOBAL-04 — Reject create as pending global admin user", async () => {});

  it.skip("UPP-ORG-CREATE-GLOBAL-05 — Reject create as approved global admin user", async () => {});

  it.skip("UPP-ORG-CREATE-GLOBAL-06 — Reject create as blocked global admin user", async () => {});

  it.skip("UPP-ORG-CREATE-GLOBAL-07 — Reject create as pending global standard user", async () => {});

  it.skip("UPP-ORG-CREATE-GLOBAL-08 — Reject create as approved global standard user", async () => {});

  it.skip("UPP-ORG-CREATE-GLOBAL-09 — Reject create as blocked global standard user", async () => {});

  it.skip("UPP-ORG-CREATE-MEMBER-01 — N/a create as pending organisation admin user", async () => {});

  it.skip("UPP-ORG-CREATE-MEMBER-02 — N/a create as approved organisation admin user", async () => {});

  it.skip("UPP-ORG-CREATE-MEMBER-03 — N/a create as blocked organisation admin user", async () => {});

  it.skip("UPP-ORG-CREATE-MEMBER-04 — N/a create as pending organisation standard user", async () => {});

  it.skip("UPP-ORG-CREATE-MEMBER-05 — N/a create as approved organisation standard user", async () => {});

  it.skip("UPP-ORG-CREATE-MEMBER-06 — N/a create as blocked organisation standard user", async () => {});
});