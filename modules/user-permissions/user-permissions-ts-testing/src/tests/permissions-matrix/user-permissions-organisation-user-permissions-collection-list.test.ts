import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionList.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-OUP-LIST-GLOBAL-01 — Reject list as pending superadmin user", async () => {});

  it.skip("UPP-OUP-LIST-GLOBAL-02 — Allow list as approved superadmin user", async () => {});

  it.skip("UPP-OUP-LIST-GLOBAL-03 — Reject list as blocked superadmin user", async () => {});

  it.skip("UPP-OUP-LIST-GLOBAL-04 — Reject list as pending global admin user", async () => {});

  it.skip("UPP-OUP-LIST-GLOBAL-05 — Reject list as approved global admin user outside org membership", async () => {});

  it.skip("UPP-OUP-LIST-GLOBAL-06 — Reject list as blocked global admin user", async () => {});

  it.skip("UPP-OUP-LIST-GLOBAL-07 — Reject list as pending global standard user", async () => {});

  it.skip("UPP-OUP-LIST-GLOBAL-08 — Reject list as approved global standard user outside org membership", async () => {});

  it.skip("UPP-OUP-LIST-GLOBAL-09 — Reject list as blocked global standard user", async () => {});

  it.skip("UPP-OUP-LIST-MEMBER-01 — Reject list as pending organisation admin user", async () => {});

  it.skip("UPP-OUP-LIST-MEMBER-02 — Allow list as approved organisation admin user", async () => {});

  it.skip("UPP-OUP-LIST-MEMBER-03 — Reject list as blocked organisation admin user", async () => {});

  it.skip("UPP-OUP-LIST-MEMBER-04 — Reject list as pending organisation standard user", async () => {});

  it.skip("UPP-OUP-LIST-MEMBER-05 — Allow list as approved organisation standard user", async () => {});

  it.skip("UPP-OUP-LIST-MEMBER-06 — Reject list as blocked organisation standard user", async () => {});

  it.skip("UPP-OUP-LIST-NON-MEMBER-01 — Reject list as any any user", async () => {});
});
