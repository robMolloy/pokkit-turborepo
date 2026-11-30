# add-default-superuser-pb-plugin

Go library in the `pokkit-turborepo` add-default-superuser module. Exposes `BindMigration()` to register a PocketBase migration that seeds the default superuser `admin@admin.com` on up and removes that record on down.

**Using this in another app:** See the module docs skill [Add the plugin to another PocketBase app](../add-default-superuser-docs/docs/skills/add-plugin-to-another-app.mdx) (or run the `add-default-superuser-docs` Docusaurus site and open **Skills**).