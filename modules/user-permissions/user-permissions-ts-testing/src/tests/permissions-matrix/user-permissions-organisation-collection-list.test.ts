import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationCollectionList.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("Allow list as any superadmin user", async () => {});

  it.skip("Reject list as pending global admin user", async () => {});

  it.skip("Allow list as approved global admin user", async () => {});

  it.skip("Reject list as blocked global admin user", async () => {});

  it.skip("Reject list as pending global standard user", async () => {});

  it.skip("Allow list as approved global standard user", async () => {});

  it.skip("Reject list as blocked global standard user", async () => {});

  it.skip("Allow list as pending organisation admin user", async () => {});

  it.skip("Allow list as approved organisation admin user", async () => {});

  it.skip("Allow list as blocked organisation admin user", async () => {});

  it.skip("Reject list as pending organisation standard user", async () => {});

  it.skip("Allow list as approved organisation standard user", async () => {});

  it.skip("Reject list as blocked organisation standard user", async () => {});
});
