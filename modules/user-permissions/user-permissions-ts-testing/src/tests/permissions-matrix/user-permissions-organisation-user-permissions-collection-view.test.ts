import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionView.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-OUP-VIEW-GLOBAL-01 — Reject view as pending superadmin user", async () => {});

  it.skip("UPP-OUP-VIEW-GLOBAL-02 — Allow view as approved superadmin user", async () => {});

  it.skip("UPP-OUP-VIEW-GLOBAL-03 — Reject view as blocked superadmin user", async () => {});

  it.skip("UPP-OUP-VIEW-GLOBAL-04 — Reject view as pending global admin user", async () => {});

  it.skip("UPP-OUP-VIEW-GLOBAL-05 — Reject view as approved global admin user outside org membership", async () => {});

  it.skip("UPP-OUP-VIEW-GLOBAL-06 — Reject view as blocked global admin user", async () => {});

  it.skip("UPP-OUP-VIEW-GLOBAL-07 — Reject view as pending global standard user", async () => {});

  it.skip("UPP-OUP-VIEW-GLOBAL-08 — Reject view as approved global standard user outside org membership", async () => {});

  it.skip("UPP-OUP-VIEW-GLOBAL-09 — Reject view as blocked global standard user", async () => {});

  it.skip("UPP-OUP-VIEW-MEMBER-01 — Reject view as pending organisation admin user", async () => {});

  it.skip("UPP-OUP-VIEW-MEMBER-02 — Allow view as approved organisation admin user", async () => {});

  it.skip("UPP-OUP-VIEW-MEMBER-03 — Reject view as blocked organisation admin user", async () => {});

  it.skip("UPP-OUP-VIEW-MEMBER-04 — Reject view as pending organisation standard user", async () => {});

  it.skip("UPP-OUP-VIEW-MEMBER-05 — Allow view as approved organisation standard user", async () => {});

  it.skip("UPP-OUP-VIEW-MEMBER-06 — Reject view as blocked organisation standard user", async () => {});

  it.skip("UPP-OUP-VIEW-NON-MEMBER-01 — Reject view as any any user", async () => {});
});
