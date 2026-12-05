import { describe, it } from "vitest";
import { userPermissionsMatrixTestsMetadata } from "./_userPermissionsMatrixTestsMetadata";

/** Scaffold from all-permissions-converted-matrix.mdx (see user store: pokkit-turborepo/user-permissions/) */
const testSuiteName = userPermissionsMatrixTestsMetadata.userPermissionsMatrixOrganisationCollectionDelete.name;

describe(`${testSuiteName} (matrix scaffold)`, () => {
  it.skip("UPP-ORG-DELETE-GLOBAL-01 — Allow delete as approved superadmin user", async () => {});

  it.skip("UPP-ORG-DELETE-GLOBAL-02 — Reject delete as pending global admin user", async () => {});

  it.skip("UPP-ORG-DELETE-GLOBAL-03 — Reject delete as approved global admin user", async () => {});

  it.skip("UPP-ORG-DELETE-GLOBAL-04 — Reject delete as blocked global admin user", async () => {});

  it.skip("UPP-ORG-DELETE-GLOBAL-05 — Reject delete as pending global standard user", async () => {});

  it.skip("UPP-ORG-DELETE-GLOBAL-06 — Reject delete as approved global standard user", async () => {});

  it.skip("UPP-ORG-DELETE-GLOBAL-07 — Reject delete as blocked global standard user", async () => {});

  it.skip("UPP-ORG-DELETE-MEMBER-01 — Reject delete as pending organisation admin user", async () => {});

  it.skip("UPP-ORG-DELETE-MEMBER-02 — Reject delete as approved organisation admin user", async () => {});

  it.skip("UPP-ORG-DELETE-MEMBER-03 — Reject delete as blocked organisation admin user", async () => {});

  it.skip("UPP-ORG-DELETE-MEMBER-04 — Reject delete as pending organisation standard user", async () => {});

  it.skip("UPP-ORG-DELETE-MEMBER-05 — Reject delete as approved organisation standard user", async () => {});

  it.skip("UPP-ORG-DELETE-MEMBER-06 — Reject delete as blocked organisation standard user", async () => {});
});
