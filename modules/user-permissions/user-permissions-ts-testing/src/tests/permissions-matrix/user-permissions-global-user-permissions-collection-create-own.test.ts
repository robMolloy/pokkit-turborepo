import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixGlobalUserPermissionsCollectionCreateOwn.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-GUP-CREATE-OWN-01 — Reject create as any superadmin user", async () => {});

  it.skip("UPP-GUP-CREATE-OWN-02 — Reject create as pending global admin user", async () => {});

  it.skip("UPP-GUP-CREATE-OWN-03 — Reject create as approved global admin user", async () => {});

  it.skip("UPP-GUP-CREATE-OWN-04 — Reject create as blocked global admin user", async () => {});

  it.skip("UPP-GUP-CREATE-OWN-05 — Reject create as pending global standard user", async () => {});

  it.skip("UPP-GUP-CREATE-OWN-06 — Reject create as approved global standard user", async () => {});

  it.skip("UPP-GUP-CREATE-OWN-07 — Reject create as blocked global standard user", async () => {});
});
