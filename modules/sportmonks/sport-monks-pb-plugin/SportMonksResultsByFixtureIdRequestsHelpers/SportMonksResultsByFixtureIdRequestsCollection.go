package SportMonksResultsByFixtureIdRequestsHelpers

import (
	"encoding/json/v2"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

const SportMonksResultsByFixtureIdRequestsCollectionId = "pbc_1167727907"
const SportMonksResultsByFixtureIdRequestsCollectionName = "sportmonks_results_by_fixture_id_requests"

func CreateSportMonksResultsByFixtureIdRequestsCollection(app core.App) error {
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
			"id": "` + SportMonksResultsByFixtureIdRequestsCollectionId + `",
			"indexes": [],
			"listRule": "",
			"name": "` + SportMonksResultsByFixtureIdRequestsCollectionName + `",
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

func DeleteSportMonksResultsByFixtureIdRequestsCollection(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksResultsByFixtureIdRequestsCollectionId)
	if err != nil {
		return err
	}

	return app.Delete(collection)
}

func RegisterSportMonksResultsByFixtureIdRequestsCollectionMigration() {
	m.Register(CreateSportMonksResultsByFixtureIdRequestsCollection, DeleteSportMonksResultsByFixtureIdRequestsCollection)
}