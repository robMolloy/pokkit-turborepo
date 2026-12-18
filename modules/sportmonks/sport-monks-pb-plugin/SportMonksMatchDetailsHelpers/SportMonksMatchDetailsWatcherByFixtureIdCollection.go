package SportMonksMatchDetailsHelpers

import (
	"encoding/json/v2"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

const SportMonksMatchDetailsWatcherByFixtureIdCollectionId = "pbc_1167727913"
const SportMonksMatchDetailsWatcherByFixtureIdCollectionName = "sportmonks_match_details_watcher_by_fixture_id"
const legacySportMonksMatchDetailsWatcherByFixtureIdCollectionName = "sportmonks_match_details_watcher_requests_by_fixture_id"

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
					"collectionId": "` + SportMonksMatchDetailsWatcherRequestsCollectionId + `",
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

	if err := app.Save(collection); err != nil {
		return err
	}

	existing, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsWatcherByFixtureIdCollectionId)
	if err != nil {
		existing, err = app.FindCollectionByNameOrId(legacySportMonksMatchDetailsWatcherByFixtureIdCollectionName)
		if err != nil {
			return err
		}
	}

	changed := false
	if existing.Name != SportMonksMatchDetailsWatcherByFixtureIdCollectionName {
		existing.Name = SportMonksMatchDetailsWatcherByFixtureIdCollectionName
		changed = true
	}
	if existing.Fields.GetByName("requestRelationId") == nil {
		existing.Fields.Add(&core.RelationField{
			Name:         "requestRelationId",
			Required:     true,
			CollectionId: SportMonksMatchDetailsWatcherRequestsCollectionId,
		})
		changed = true
	}
	if !changed {
		return nil
	}

	return app.Save(existing)
}

func DeleteSportMonksMatchDetailsWatcherByFixtureIdCollection(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsWatcherByFixtureIdCollectionId)
	if err != nil {
		return err
	}

	return app.Delete(collection)
}

func RegisterSportMonksMatchDetailsWatcherByFixtureIdCollectionMigration() {
	m.Register(CreateSportMonksMatchDetailsWatcherByFixtureIdCollection, DeleteSportMonksMatchDetailsWatcherByFixtureIdCollection)
}