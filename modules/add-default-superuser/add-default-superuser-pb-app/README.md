# add-default-superuser-pb-app

PocketBase application binary (`src/main.go`) that boots PocketBase, calls the add-default-superuser plugin’s `BindMigration()`, and registers migratecmd so the default superuser migration runs with the app. Built by the testing package and used for local dev via root `pnpm add-default-superuser-dev`.