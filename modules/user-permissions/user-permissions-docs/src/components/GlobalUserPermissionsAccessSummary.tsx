import React from "react";

/**
 * Canonical phrasing for globalUserPermissions PocketBase API rules.
 * Reuse on any doc page that describes this collection.
 */
export default function GlobalUserPermissionsAccessSummary(): React.ReactElement {
  return (
    <>
      <p>
        <strong>
          <code>globalUserPermissions</code> API access (PocketBase rules)
        </strong>
      </p>
      <ul>
        <li>
          <strong>Mutations</strong> (create, update, delete): only{" "}
          <strong>approved global superadmins</strong>. An approved superadmin cannot update or
          delete their own row (lock-out protection).
        </li>
        <li>
          <strong>View and list any record</strong>: any globally <strong>approved</strong> user,
          regardless of role.
        </li>
        <li>
          <strong>View and list own record</strong>: any user who has a row, including{" "}
          <strong>pending</strong> or <strong>blocked</strong> users who are not approved.
        </li>
      </ul>
    </>
  );
}