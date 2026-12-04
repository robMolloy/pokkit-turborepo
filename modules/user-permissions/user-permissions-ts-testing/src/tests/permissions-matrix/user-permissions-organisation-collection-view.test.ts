import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationCollectionView.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("Allow view as any superadmin user", async () => {});

  it.skip("Reject view as pending global admin user", async () => {});

  it.skip("Allow view as approved global admin user", async () => {});

  it.skip("Reject view as blocked global admin user", async () => {});

  it.skip("Reject view as pending global standard user", async () => {});

  it.skip("Allow view as approved global standard user", async () => {});

  it.skip("Reject view as blocked global standard user", async () => {});

  it.skip("Allow view as pending organisation admin user", async () => {});

  it.skip("Allow view as approved organisation admin user", async () => {});

  it.skip("Allow view as blocked organisation admin user", async () => {});

  it.skip("Reject view as pending organisation standard user", async () => {});

  it.skip("Allow view as approved organisation standard user", async () => {});

  it.skip("Reject view as blocked organisation standard user", async () => {});
});
