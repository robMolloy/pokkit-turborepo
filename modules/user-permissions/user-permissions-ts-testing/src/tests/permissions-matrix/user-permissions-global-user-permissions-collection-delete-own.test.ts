import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionDeleteOwn.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-GUP-DELETE-OWN-01 — Reject delete as any superadmin user", async () => {});

  it.skip("UPP-GUP-DELETE-OWN-02 — Reject delete as pending global admin user", async () => {});

  it.skip("UPP-GUP-DELETE-OWN-03 — Allow delete as approved global admin user", async () => {});

  it.skip("UPP-GUP-DELETE-OWN-04 — Reject delete as blocked global admin user", async () => {});

  it.skip("UPP-GUP-DELETE-OWN-05 — Reject delete as pending global standard user", async () => {});

  it.skip("UPP-GUP-DELETE-OWN-06 — Allow delete as approved global standard user", async () => {});

  it.skip("UPP-GUP-DELETE-OWN-07 — Reject delete as blocked global standard user", async () => {});
});
