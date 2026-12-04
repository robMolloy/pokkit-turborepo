import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionCreate.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("Reject create as pending superadmin user", async () => {});

  it.skip("Allow create as approved superadmin user", async () => {});

  it.skip("Reject create as blocked superadmin user", async () => {});

  it.skip("Reject create as pending global admin user", async () => {});

  it.skip("Reject create as approved global admin user", async () => {});

  it.skip("Reject create as blocked global admin user", async () => {});

  it.skip("Reject create as pending global standard user", async () => {});

  it.skip("Reject create as approved global standard user", async () => {});

  it.skip("Reject create as blocked global standard user", async () => {});

  it.skip("Reject create as pending organisation admin user", async () => {});

  it.skip("Allow create as approved organisation admin user", async () => {});

  it.skip("Reject create as blocked organisation admin user", async () => {});

  it.skip("Reject create as pending organisation standard user", async () => {});

  it.skip("Reject create as approved organisation standard user", async () => {});

  it.skip("Reject create as blocked organisation standard user", async () => {});

  it.skip("Reject create as any any user", async () => {});
});
