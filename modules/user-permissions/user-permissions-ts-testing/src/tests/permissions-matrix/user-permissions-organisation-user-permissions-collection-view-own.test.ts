import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from permission matrices in user-permissions-docs */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionViewOwn.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-OUP-VIEW-OWN-01 — Allow view own as approved organisation admin user", async () => {});

  it.skip("UPP-OUP-VIEW-OWN-02 — Reject view own as pending organisation admin user", async () => {});

  it.skip("UPP-OUP-VIEW-OWN-03 — Reject view own as blocked organisation admin user", async () => {});

  it.skip("UPP-OUP-VIEW-OWN-04 — Allow view own as approved organisation standard user", async () => {});

  it.skip("UPP-OUP-VIEW-OWN-05 — Reject view own as pending organisation standard user", async () => {});

  it.skip("UPP-OUP-VIEW-OWN-06 — Reject view own as blocked organisation standard user", async () => {});
});