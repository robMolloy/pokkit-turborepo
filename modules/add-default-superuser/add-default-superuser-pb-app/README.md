# add-default-superuser-pb-app

PocketBase application binary that wires in `add-default-superuser-pb-plugin` and exposes the standard migrate/serve CLI (`src/main.go`). Use from the monorepo via `pnpm add-default-superuser-dev` when you need a local instance with the default superuser migration applied.