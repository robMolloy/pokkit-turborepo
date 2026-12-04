import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionUpdate.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-GUP-UPDATE-OTHER-01 — Allow update as any superadmin user", async () => {});

  it.skip("UPP-GUP-UPDATE-OTHER-02 — Reject update as pending global admin user", async () => {});

  it.skip("UPP-GUP-UPDATE-OTHER-03 — Reject update as approved global admin user", async () => {});

  it.skip("UPP-GUP-UPDATE-OTHER-04 — Reject update as blocked global admin user", async () => {});

  it.skip("UPP-GUP-UPDATE-OTHER-05 — Reject update as pending global standard user", async () => {});

  it.skip("UPP-GUP-UPDATE-OTHER-06 — Reject update as approved global standard user", async () => {});

  it.skip("UPP-GUP-UPDATE-OTHER-07 — Reject update as blocked global standard user", async () => {});
});
