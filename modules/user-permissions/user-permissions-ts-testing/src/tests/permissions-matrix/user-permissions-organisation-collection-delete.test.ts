import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from permission matrices in user-permissions-docs */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationCollectionDelete.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-ORG-DELETE-GLOBAL-01 — Reject delete as pending superadmin user", async () => {});

  it.skip("UPP-ORG-DELETE-GLOBAL-02 — Allow delete as approved superadmin user", async () => {});

  it.skip("UPP-ORG-DELETE-GLOBAL-03 — Reject delete as blocked superadmin user", async () => {});

  it.skip("UPP-ORG-DELETE-GLOBAL-04 — Reject delete as pending global admin user", async () => {});

  it.skip("UPP-ORG-DELETE-GLOBAL-05 — Reject delete as approved global admin user", async () => {});

  it.skip("UPP-ORG-DELETE-GLOBAL-06 — Reject delete as blocked global admin user", async () => {});

  it.skip("UPP-ORG-DELETE-GLOBAL-07 — Reject delete as pending global standard user", async () => {});

  it.skip("UPP-ORG-DELETE-GLOBAL-08 — Reject delete as approved global standard user", async () => {});

  it.skip("UPP-ORG-DELETE-GLOBAL-09 — Reject delete as blocked global standard user", async () => {});

  it.skip("UPP-ORG-DELETE-MEMBER-01 — Reject delete as pending organisation admin user", async () => {});

  it.skip("UPP-ORG-DELETE-MEMBER-02 — Reject delete as approved organisation admin user", async () => {});

  it.skip("UPP-ORG-DELETE-MEMBER-03 — Reject delete as blocked organisation admin user", async () => {});

  it.skip("UPP-ORG-DELETE-MEMBER-04 — Reject delete as pending organisation standard user", async () => {});

  it.skip("UPP-ORG-DELETE-MEMBER-05 — Reject delete as approved organisation standard user", async () => {});

  it.skip("UPP-ORG-DELETE-MEMBER-06 — Reject delete as blocked organisation standard user", async () => {});
});