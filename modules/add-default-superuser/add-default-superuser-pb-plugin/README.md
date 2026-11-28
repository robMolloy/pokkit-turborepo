# add-default-superuser-pb-plugin

Go library for PocketBase that registers a migration via `BindMigration()`: on up it seeds a default superuser (`admin@admin.com`), on down it removes that record. Consumed by `add-default-superuser-pb-app` in the pokkit-turborepo monorepo.