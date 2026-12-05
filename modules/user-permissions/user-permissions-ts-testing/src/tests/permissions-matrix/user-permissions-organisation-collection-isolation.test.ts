import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from permission matrices in user-permissions-docs */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationCollectionIsolation.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-ORG-CREATE-ISOLATION-01 — Reject create as approved organisation admin user", async () => {});

  it.skip("UPP-ORG-UPDATE-ISOLATION-01 — Reject update as approved organisation admin user", async () => {});

  it.skip("UPP-ORG-DELETE-ISOLATION-01 — Reject delete as approved organisation admin user", async () => {});
});
