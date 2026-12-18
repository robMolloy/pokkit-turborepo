package SportMonksMatchDetailsHelpers

import (
	"encoding/json/v2"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

const SportMonksMatchDetailsWatcherByFixtureIdCollectionId = "pbc_1167727914"
const SportMonksMatchDetailsWatcherByFixtureIdCollectionName = "sportmonks_match_details_watcher_by_fixture_id"

func CreateSportMonksMatchDetailsWatcherByFixtureIdCollection(app core.App) error {
	jsonData := `{
			"createRule": "",
			"deleteRule": "",
			"fields": [
				{
					"autogeneratePattern": "[a-z0-9]{15}",
					"help": "",
					"hidden": false,
					"id": "text3208210256",
					"max": 15,
					"min": 15,
					"name": "id",
					"pattern": "^[a-z0-9]+$",
					"presentable": false,
					"primaryKey": true,
					"required": true,
					"system": true,
					"type": "text"
				},
				{
					"help": "",
					"hidden": false,
					"id": "select2063623453",
					"maxSelect": 0,
					"name": "status",
					"presentable": false,
					"required": false,
					"system": false,
					"type": "select",
					"values": [
						"pending",
						"running",
						"failed"
					]
				},
				{
					"autogeneratePattern": "",
					"help": "",
					"hidden": false,
					"id": "text1011161193",
					"max": 0,
					"min": 0,
					"name": "sportmonks_fixtureId",
					"pattern": "",
					"presentable": false,
					"primaryKey": false,
					"required": true,
					"system": false,
					"type": "text"
				},
				{
					"cascadeDelete": false,
					"collectionId": "` + SportMonksMatchDetailsWatcherRequestsByFixtureIdCollectionId + `",
					"help": "",
					"hidden": false,
					"id": "relation2861453935",
					"maxSelect": 0,
					"minSelect": 0,
					"name": "requestRelationId",
					"presentable": false,
					"required": true,
					"system": false,
					"type": "relation"
				},
				{
					"hidden": false,
					"id": "autodate2990389176",
					"name": "created",
					"onCreate": true,
					"onUpdate": false,
					"presentable": false,
					"system": false,
					"type": "autodate"
				},
				{
					"hidden": false,
					"id": "autodate3332085495",
					"name": "updated",
					"onCreate": true,
					"onUpdate": true,
					"presentable": false,
					"system": false,
					"type": "autodate"
				}
			],
			"id": "` + SportMonksMatchDetailsWatcherByFixtureIdCollectionId + `",
			"indexes": [],
			"listRule": "",
			"name": "` + SportMonksMatchDetailsWatcherByFixtureIdCollectionName + `",
			"system": false,
			"type": "base",
			"updateRule": "",
			"viewRule": ""
		}`

	collection := &core.Collection{}
	if err := json.Unmarshal([]byte(jsonData), &collection); err != nil {
		return err
	}

	return app.Save(collection)
}

func DeleteSportMonksMatchDetailsWatcherByFixtureIdCollection(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsWatcherByFixtureIdCollectionId)
	if err != nil {
		return err
	}

	return app.Delete(collection)
}

// RegisterSportMonksMatchDetailsWatcherByFixtureIdCollectionMigration must live in a
// source file that sorts after SportMonksMatchDetailsWatcherRequestsByFixtureIdCollection.go
// because PocketBase runs plugin migrations in filename order.
func RegisterSportMonksMatchDetailsWatcherByFixtureIdCollectionMigration() {
	m.Register(CreateSportMonksMatchDetailsWatcherByFixtureIdCollection, DeleteSportMonksMatchDetailsWatcherByFixtureIdCollection)
}