# add-default-superuser-pb-plugin

Go library for PocketBase that registers a migration via `BindMigration()`: on up it creates the default superuser `admin@admin.com` (password matches email); on down it deletes that record. Import from the pb-app or other PocketBase binaries in `pokkit-turborepo`.