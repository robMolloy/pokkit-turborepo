# sport-monks-pb-plugin

PocketBase plugin for the sport-monks module: fetch data from the Sport Monks API and ingest it into the database.

`Bind()` registers collection migrations and hooks that call Sport Monks when request records are created.

`SportMonksSharedHelpers` centralises the on-request-create flow: create a response proxy, save `pending`, call the API with the token, then save `success` or `failed` with `raw_data`.

Also exports collection name/id constants and typed record proxies (`SportMonksLeagueRecordProxy`, request/response proxies, and convert helpers) from `main.go`, mirroring the user-permissions PB plugins.