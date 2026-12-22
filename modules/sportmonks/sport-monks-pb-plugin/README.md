# sport-monks-pb-plugin

PocketBase plugin for the sport-monks module: fetch data from the Sport Monks API and ingest it into the database.

`Bind()` registers collection migrations and hooks that call Sport Monks when request records are created.

Collection migrations live in `RegisterMigration{Entity}{N}_*.go` files. Letter **A** (default superuser) is optional; letters **B** (global user permissions) and **C** (organisation permissions) belong to the user-permissions plugins and must be registered before this plugin. Entity letters here follow the domain order in `Bind()` (E = leagues, F = fixtures, G = seasons, H = match details, I = teams, J = standings), with `N` starting at 1 within each group.

Also exports collection name/id constants and typed record proxies (`SportMonksLeagueRecordProxy`, request/response proxies, and convert helpers) from `main.go`, mirroring the user-permissions PB plugins.