package SportMonksFixturesBySeasonIdResponsesHelpers

import (
	"encoding/json/v2"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksFixturesBySeasonIdRequestsHelpers"
)

const SportMonksFixturesBySeasonIdResponsesCollectionId = "pbc_1167727901"
const SportMonksFixturesBySeasonIdResponsesCollectionName = "sportmonks_fixtures_by_season_id_responses"

func CreateSportMonksFixturesBySeasonIdResponsesCollection(app core.App) error {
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
					"id": "select2063623452",
					"maxSelect": 0,
					"name": "status",
					"presentable": false,
					"required": false,
					"system": false,
					"type": "select",
					"values": [
						"pending",
						"running",
						"success",
						"failed"
					]
				},
				{
					"cascadeDelete": false,
					"collectionId": "` + SportMonksFixturesBySeasonIdRequestsHelpers.SportMonksFixturesBySeasonIdRequestsCollectionId + `",
					"help": "",
					"hidden": false,
					"id": "relation2861453934",
					"maxSelect": 0,
					"minSelect": 0,
					"name": "requestRelationId",
					"presentable": false,
					"required": true,
					"system": false,
					"type": "relation"
				},
				{
					"help": "",
					"hidden": false,
					"id": "json2252687305",
					"maxSize": 0,
					"name": "raw_data",
					"presentable": false,
					"required": false,
					"system": false,
					"type": "json"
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
			"id": "` + SportMonksFixturesBySeasonIdResponsesCollectionId + `",
			"indexes": [],
			"listRule": "",
			"name": "` + SportMonksFixturesBySeasonIdResponsesCollectionName + `",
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

func DeleteSportMonksFixturesBySeasonIdResponsesCollection(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksFixturesBySeasonIdResponsesCollectionId)
	if err != nil {
		return err
	}

	return app.Delete(collection)
}

func RegisterSportMonksFixturesBySeasonIdResponsesCollectionMigration() {
	m.Register(CreateSportMonksFixturesBySeasonIdResponsesCollection, DeleteSportMonksFixturesBySeasonIdResponsesCollection)
}
