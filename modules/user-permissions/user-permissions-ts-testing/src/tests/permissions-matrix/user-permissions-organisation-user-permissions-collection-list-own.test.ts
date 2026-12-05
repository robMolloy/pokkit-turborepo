import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from permission matrices in user-permissions-docs */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionListOwn.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-OUP-LIST-OWN-01 — Allow list own as approved organisation admin user", async () => {});

  it.skip("UPP-OUP-LIST-OWN-02 — Reject list own as pending organisation admin user", async () => {});

  it.skip("UPP-OUP-LIST-OWN-03 — Reject list own as blocked organisation admin user", async () => {});

  it.skip("UPP-OUP-LIST-OWN-04 — Allow list own as approved organisation standard user", async () => {});

  it.skip("UPP-OUP-LIST-OWN-05 — Reject list own as pending organisation standard user", async () => {});

  it.skip("UPP-OUP-LIST-OWN-06 — Reject list own as blocked organisation standard user", async () => {});
});