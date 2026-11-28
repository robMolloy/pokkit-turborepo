# add-default-superuser-pb-plugin

Go library in the `pokkit-turborepo` add-default-superuser module. Exposes `BindMigration()` to register a PocketBase migration that seeds the default superuser `admin@admin.com` on up and removes that record on down.