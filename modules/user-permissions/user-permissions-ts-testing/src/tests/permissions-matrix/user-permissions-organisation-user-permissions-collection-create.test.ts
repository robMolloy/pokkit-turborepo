import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionCreate.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-OUP-CREATE-GLOBAL-01 — Reject create as pending superadmin user", async () => {});

  it.skip("UPP-OUP-CREATE-GLOBAL-02 — Allow create as approved superadmin user", async () => {});

  it.skip("UPP-OUP-CREATE-GLOBAL-03 — Reject create as blocked superadmin user", async () => {});

  it.skip("UPP-OUP-CREATE-GLOBAL-04 — Reject create as pending global admin user", async () => {});

  it.skip("UPP-OUP-CREATE-GLOBAL-05 — Reject create as approved global admin user", async () => {});

  it.skip("UPP-OUP-CREATE-GLOBAL-06 — Reject create as blocked global admin user", async () => {});

  it.skip("UPP-OUP-CREATE-GLOBAL-07 — Reject create as pending global standard user", async () => {});

  it.skip("UPP-OUP-CREATE-GLOBAL-08 — Reject create as approved global standard user", async () => {});

  it.skip("UPP-OUP-CREATE-GLOBAL-09 — Reject create as blocked global standard user", async () => {});

  it.skip("UPP-OUP-CREATE-MEMBER-01 — Reject create as pending organisation admin user", async () => {});

  it.skip("UPP-OUP-CREATE-MEMBER-02 — Reject create as approved organisation admin user", async () => {});

  it.skip("UPP-OUP-CREATE-MEMBER-03 — Reject create as blocked organisation admin user", async () => {});

  it.skip("UPP-OUP-CREATE-MEMBER-04 — Reject create as pending organisation standard user", async () => {});

  it.skip("UPP-OUP-CREATE-MEMBER-05 — Reject create as approved organisation standard user", async () => {});

  it.skip("UPP-OUP-CREATE-MEMBER-06 — Reject create as blocked organisation standard user", async () => {});

  it.skip("UPP-OUP-CREATE-NON-MEMBER-01 — Reject create as any any user", async () => {});
});
