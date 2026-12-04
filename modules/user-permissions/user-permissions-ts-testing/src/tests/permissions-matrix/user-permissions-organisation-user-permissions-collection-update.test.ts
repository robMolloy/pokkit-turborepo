import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationUserPermissionsCollectionUpdate.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("Reject update as pending superadmin user", async () => {});

  it.skip("Allow update as approved superadmin user", async () => {});

  it.skip("Reject update as blocked superadmin user", async () => {});

  it.skip("Reject update as pending global admin user", async () => {});

  it.skip("Reject update as approved global admin user", async () => {});

  it.skip("Reject update as blocked global admin user", async () => {});

  it.skip("Reject update as pending global standard user", async () => {});

  it.skip("Reject update as approved global standard user", async () => {});

  it.skip("Reject update as blocked global standard user", async () => {});

  it.skip("Reject update as pending organisation admin user", async () => {});

  it.skip("Allow update as approved organisation admin user", async () => {});

  it.skip("Reject update as blocked organisation admin user", async () => {});

  it.skip("Reject update as pending organisation standard user", async () => {});

  it.skip("Reject update as approved organisation standard user", async () => {});

  it.skip("Reject update as blocked organisation standard user", async () => {});

  it.skip("Reject update as any any user", async () => {});

  it.skip("Reject update when userId or orgId would change on organisation user permission", async () => {});
});
