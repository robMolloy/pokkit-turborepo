package SportMonksFixturesHelpers

import (
	"encoding/json/v2"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

const SportMonksFixturesCollectionId = "pbc_3237004622"
const SportMonksFixturesCollectionName = "sportmonks_fixtures"

func CreateSportMonksFixturesCollection(app core.App) error {
	jsonData := `{
			"createRule": "@collection.globalUserPermissions.userId ?= @request.auth.id \n&& @collection.globalUserPermissions.role ?= \"superadmin\"\n&& @collection.globalUserPermissions.status ?= \"approved\"",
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
					"id": "number1487914206",
					"max": null,
					"min": null,
					"name": "sportmonks_league_id",
					"onlyInt": true,
					"presentable": false,
					"required": false,
					"system": false,
					"type": "number"
				},
				{
					"help": "",
					"hidden": false,
					"id": "number1321206225",
					"max": null,
					"min": null,
					"name": "sportmonks_season_id",
					"onlyInt": true,
					"presentable": false,
					"required": false,
					"system": false,
					"type": "number"
				},
				{
					"help": "",
					"hidden": false,
					"id": "number3844366701",
					"max": null,
					"min": null,
					"name": "sportmonks_fixture_id",
					"onlyInt": true,
					"presentable": false,
					"required": false,
					"system": false,
					"type": "number"
				},
				{
					"autogeneratePattern": "",
					"help": "",
					"hidden": false,
					"id": "text3718826384",
					"max": 0,
					"min": 0,
					"name": "fixture_name",
					"pattern": "",
					"presentable": false,
					"primaryKey": false,
					"required": false,
					"system": false,
					"type": "text"
				},
				{
					"autogeneratePattern": "",
					"help": "",
					"hidden": false,
					"id": "text1538402841",
					"max": 0,
					"min": 0,
					"name": "result_info",
					"pattern": "",
					"presentable": false,
					"primaryKey": false,
					"required": false,
					"system": false,
					"type": "text"
				},
				{
					"help": "",
					"hidden": false,
					"id": "date4892015634",
					"max": "",
					"min": "",
					"name": "starting_at",
					"presentable": false,
					"required": false,
					"system": false,
					"type": "date"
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
			"id": "` + SportMonksFixturesCollectionId + `",
			"indexes": [
				"CREATE UNIQUE INDEX ` + "`" + `idx_a5tibnn82g` + "`" + ` ON ` + "`" + SportMonksFixturesCollectionName + "`" + ` (` + "`" + `sportmonks_fixture_id` + "`" + `)"
			],
			"listRule": "",
			"name": "` + SportMonksFixturesCollectionName + `",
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

func DeleteSportMonksFixturesCollection(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksFixturesCollectionId)
	if err != nil {
		return err
	}

	return app.Delete(collection)
}

func RegisterMigrationF1_SportMonksFixturesCollection() {
	m.Register(CreateSportMonksFixturesCollection, DeleteSportMonksFixturesCollection)
}
