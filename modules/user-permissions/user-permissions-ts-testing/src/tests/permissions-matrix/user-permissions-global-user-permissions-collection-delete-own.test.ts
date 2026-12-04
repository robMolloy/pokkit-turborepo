import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionDeleteOwn.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("Reject delete as any superadmin user", async () => {});

  it.skip("Reject delete as pending global admin user", async () => {});

  it.skip("Allow delete as approved global admin user", async () => {});

  it.skip("Reject delete as blocked global admin user", async () => {});

  it.skip("Reject delete as pending global standard user", async () => {});

  it.skip("Allow delete as approved global standard user", async () => {});

  it.skip("Reject delete as blocked global standard user", async () => {});
});
