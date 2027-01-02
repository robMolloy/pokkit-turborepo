package SportMonksSeasonsHelpers

import (
	"encoding/json/v2"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

func UpdateSportMonksWatchSeasonsCollectionRules(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksWatchSeasonsCollectionId)
	if err != nil {
		return err
	}

	if err := json.Unmarshal([]byte(`{
"createRule": "@collection.globalUserPermissions.userId ?= @request.auth.id \n&& @collection.globalUserPermissions.role ?= \"superadmin\"\n&& @collection.globalUserPermissions.status ?= \"approved\"",
"deleteRule": "@collection.globalUserPermissions.userId ?= @request.auth.id \n&& @collection.globalUserPermissions.role ?= \"superadmin\"\n&& @collection.globalUserPermissions.status ?= \"approved\"",
"updateRule": null,
"listRule": "",
"viewRule": ""
}`), &collection); err != nil {
		return err
	}

	return app.Save(collection)
}

func RevertSportMonksWatchSeasonsCollectionRules(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksWatchSeasonsCollectionId)
	if err != nil {
		return err
	}

	if err := json.Unmarshal([]byte(`{
"createRule": null,
"deleteRule": "",
"updateRule": "",
"listRule": "",
"viewRule": ""
}`), &collection); err != nil {
		return err
	}

	return app.Save(collection)
}

func RegisterMigrationG5_SportMonksWatchSeasonsCollectionRules() {
	m.Register(UpdateSportMonksWatchSeasonsCollectionRules, RevertSportMonksWatchSeasonsCollectionRules)
}