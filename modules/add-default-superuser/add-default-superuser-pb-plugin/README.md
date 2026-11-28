# add-default-superuser-pb-plugin

PocketBase migration that creates `admin@admin.com` in `_superusers` on up and deletes it on down. Call `BindMigration()` from your app `main`.