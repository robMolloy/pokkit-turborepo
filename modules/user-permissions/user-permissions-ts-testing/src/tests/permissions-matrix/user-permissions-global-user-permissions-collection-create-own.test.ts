import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionCreateOwn.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("Reject create as any superadmin user", async () => {});

  it.skip("Reject create as pending global admin user", async () => {});

  it.skip("Reject create as approved global admin user", async () => {});

  it.skip("Reject create as blocked global admin user", async () => {});

  it.skip("Reject create as pending global standard user", async () => {});

  it.skip("Reject create as approved global standard user", async () => {});

  it.skip("Reject create as blocked global standard user", async () => {});
});
