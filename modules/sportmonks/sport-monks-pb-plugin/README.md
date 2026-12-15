# sport-monks-pb-plugin

PocketBase plugin for the sport-monks module: fetch data from the Sport Monks API and ingest it into the database.

`Bind()` registers collection migrations and hooks that call Sport Monks when request records are created.

Also exports collection name/id constants and typed record proxies (`SportMonksLeagueRecordProxy`, request/response proxies, and convert helpers) from `main.go`, mirroring the user-permissions PB plugins.