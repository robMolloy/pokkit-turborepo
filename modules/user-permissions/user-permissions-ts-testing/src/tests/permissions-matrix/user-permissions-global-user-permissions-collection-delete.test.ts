import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionDelete.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-GUP-DELETE-OTHER-01 — Allow delete as any superadmin user", async () => {});

  it.skip("UPP-GUP-DELETE-OTHER-02 — Reject delete as pending global admin user", async () => {});

  it.skip("UPP-GUP-DELETE-OTHER-03 — Reject delete as approved global admin user", async () => {});

  it.skip("UPP-GUP-DELETE-OTHER-04 — Reject delete as blocked global admin user", async () => {});

  it.skip("UPP-GUP-DELETE-OTHER-05 — Reject delete as pending global standard user", async () => {});

  it.skip("UPP-GUP-DELETE-OTHER-06 — Reject delete as approved global standard user", async () => {});

  it.skip("UPP-GUP-DELETE-OTHER-07 — Reject delete as blocked global standard user", async () => {});
});
