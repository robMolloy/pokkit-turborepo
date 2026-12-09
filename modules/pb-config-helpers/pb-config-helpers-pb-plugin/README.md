# pb-config-helpers-pb-plugin

Go library in the shared **pb-config-helpers** module. Other `pb-config-*` PocketBase plugins import this package for common config helpers instead of reimplementing them.

Exposes `BindMigration()` to register a PocketBase migration that seeds the default superuser `admin@admin.com` on up and removes that record on down.
