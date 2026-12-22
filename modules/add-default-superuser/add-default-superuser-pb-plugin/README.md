# add-default-superuser-pb-plugin

Go library in the `pokkit-turborepo` add-default-superuser module.

- `BindMigration()` — registers migration **A1** (see below).
- Collection migrations live in `RegisterMigration{A}{N}_*.go` files: letter **A** = default superuser (**A1** seeds `admin@admin.com` on up and removes that record on down). Register before user-permissions-global (**B**) and other Pokkit plugins so dev/test superuser credentials exist where needed.

**Using this in another app:** See the module docs skill [Add the plugin to another PocketBase app](../add-default-superuser-docs/docs/skills/add-plugin-to-another-app.mdx) (or run the `add-default-superuser-docs` Docusaurus site and open **Skills**).