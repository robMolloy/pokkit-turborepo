# pb-config-helpers-ts-helpers

Shared TypeScript helpers for **other modules** in the pokkit-turborepo `pb-config-*` family. Import `@repo/pb-config-helpers-ts-helpers` from sibling packages instead of copying the same constants and auth helpers.

Exports `superuserEmail`, `superuserPassword`, `superusersCollectionName`, and `authDefaultSuperuserWithEmailAndPassword` (`index.ts`), kept in sync with the Go plugin defaults so tests and clients across modules can authenticate against the seeded superuser.
