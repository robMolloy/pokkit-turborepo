# user-permissions-pb-ts-helpers

TypeScript workspace package exporting `superuserEmail`, `superuserPassword`, `superusersCollectionName`, and `authDefaultSuperuserWithEmailAndPassword` (`index.ts`), kept in sync with the Go plugin defaults so tests and other TS code can authenticate against the seeded superuser.

Also exports plugin collection name constants (`usersCollectionName`, `globalUserPermissionsCollectionName`, `organisationsCollectionName`, `organisationUserPermissionsCollectionName`, and `userPermissionsCollectionNames`) aligned with the user-permissions PocketBase migrations.
