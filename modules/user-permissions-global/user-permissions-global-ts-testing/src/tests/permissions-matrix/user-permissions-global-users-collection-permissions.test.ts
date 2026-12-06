import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixUsersCollectionPermissions.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-USR-CREATE-PLANNED-01 — Allow create as pending superadmin user", async () => {});

  it.skip("UPP-USR-VIEW-PLANNED-01 — Default view as pending superadmin user", async () => {});

  it.skip("UPP-USR-LIST-PLANNED-01 — Default list as pending superadmin user", async () => {});

  it.skip("UPP-USR-UPDATE-PLANNED-01 — Allow update as pending superadmin user", async () => {});

  it.skip("UPP-USR-DELETE-PLANNED-01 — Allow delete as pending superadmin user", async () => {});

  it.skip("UPP-USR-CREATE-PLANNED-02 — Allow create as approved superadmin user", async () => {});

  it.skip("UPP-USR-VIEW-PLANNED-02 — Default view as approved superadmin user", async () => {});

  it.skip("UPP-USR-LIST-PLANNED-02 — Default list as approved superadmin user", async () => {});

  it.skip("UPP-USR-UPDATE-PLANNED-02 — Allow update as approved superadmin user", async () => {});

  it.skip("UPP-USR-DELETE-PLANNED-02 — Allow delete as approved superadmin user", async () => {});

  it.skip("UPP-USR-CREATE-PLANNED-03 — Allow create as blocked superadmin user", async () => {});

  it.skip("UPP-USR-VIEW-PLANNED-03 — Default view as blocked superadmin user", async () => {});

  it.skip("UPP-USR-LIST-PLANNED-03 — Default list as blocked superadmin user", async () => {});

  it.skip("UPP-USR-UPDATE-PLANNED-03 — Allow update as blocked superadmin user", async () => {});

  it.skip("UPP-USR-DELETE-PLANNED-03 — Allow delete as blocked superadmin user", async () => {});

  it.skip("UPP-USR-CREATE-PLANNED-04 — Default create as any global admin user", async () => {});

  it.skip("UPP-USR-VIEW-PLANNED-04 — Default view as any global admin user", async () => {});

  it.skip("UPP-USR-LIST-PLANNED-04 — Default list as any global admin user", async () => {});

  it.skip("UPP-USR-UPDATE-PLANNED-04 — Default update as any global admin user", async () => {});

  it.skip("UPP-USR-DELETE-PLANNED-04 — Default delete as any global admin user", async () => {});

  it.skip("UPP-USR-CREATE-PLANNED-05 — Default create as any global standard user", async () => {});

  it.skip("UPP-USR-VIEW-PLANNED-05 — Default view as any global standard user", async () => {});

  it.skip("UPP-USR-LIST-PLANNED-05 — Default list as any global standard user", async () => {});

  it.skip("UPP-USR-UPDATE-PLANNED-05 — Default update as any global standard user", async () => {});

  it.skip("UPP-USR-DELETE-PLANNED-05 — Default delete as any global standard user", async () => {});
});
