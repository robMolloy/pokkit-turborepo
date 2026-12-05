import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationCollectionUpdate.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-ORG-UPDATE-GLOBAL-01 — Allow update as approved superadmin user", async () => {});

  it.skip("UPP-ORG-UPDATE-GLOBAL-02 — Reject update as pending global admin user", async () => {});

  it.skip("UPP-ORG-UPDATE-GLOBAL-03 — Reject update as approved global admin user", async () => {});

  it.skip("UPP-ORG-UPDATE-GLOBAL-04 — Reject update as blocked global admin user", async () => {});

  it.skip("UPP-ORG-UPDATE-GLOBAL-05 — Reject update as pending global standard user", async () => {});

  it.skip("UPP-ORG-UPDATE-GLOBAL-06 — Reject update as approved global standard user", async () => {});

  it.skip("UPP-ORG-UPDATE-GLOBAL-07 — Reject update as blocked global standard user", async () => {});

  it.skip("UPP-ORG-UPDATE-MEMBER-01 — Reject update as pending organisation admin user", async () => {});

  it.skip("UPP-ORG-UPDATE-MEMBER-02 — Reject update as approved organisation admin user", async () => {});

  it.skip("UPP-ORG-UPDATE-MEMBER-03 — Reject update as blocked organisation admin user", async () => {});

  it.skip("UPP-ORG-UPDATE-MEMBER-04 — Reject update as pending organisation standard user", async () => {});

  it.skip("UPP-ORG-UPDATE-MEMBER-05 — Reject update as approved organisation standard user", async () => {});

  it.skip("UPP-ORG-UPDATE-MEMBER-06 — Reject update as blocked organisation standard user", async () => {});
});
