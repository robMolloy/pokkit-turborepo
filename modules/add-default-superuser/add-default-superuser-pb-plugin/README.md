# add-default-superuser-pb-plugin

Go library that registers a PocketBase migration to seed a default superuser account on migrate up, and remove it on migrate down.

## Behavior

`BindMigration()` registers a migration pair:

- **Up:** Creates a record in the `_superusers` collection with email `admin@admin.com` and password `admin@admin.com`.
- **Down:** Finds that record by email and deletes it.

Credentials are defined in `main.go` as package-level variables (`email` and `pass`, currently both `admin@admin.com`). TypeScript clients should use the matching constants exported from [`add-default-superuser-pb-ts-api`](../add-default-superuser-pb-ts-api/index.ts).

## Usage

Import the package from a PocketBase app `main` and call `BindMigration()` before starting the app:

```go
import addDefaultSuperuserPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/add-default-superuser/add-default-superuser-pb-plugin"

func main() {
    app := pocketbase.New()
    addDefaultSuperuserPbPlugin.BindMigration()
    // register migratecmd, then app.Start()
}
```

The [`add-default-superuser-pb-app`](../add-default-superuser-pb-app/README.md) package is a minimal reference app that wires this in.

## Package layout

| File      | Role                                      |
| --------- | ----------------------------------------- |
| `main.go` | `BindMigration()` and migration handlers  |

This package is not published on its own; it is consumed from the monorepo root Go module.