package SportMonksSeasonsHelpers

import (
	"encoding/json/v2"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

const SportMonksSeasonsCollectionId = "pbc_4107461592"
const SportMonksSeasonsCollectionName = "sportmonks_seasons"

func CreateSportMonksSeasonsCollection(app core.App) error {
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
					"name": "sportmonks_season_id",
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
					"id": "text1579384326",
					"max": 0,
					"min": 0,
					"name": "season_name",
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
					"id": "number14879142062",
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
					"help": "",
					"hidden": false,
					"id": "date4892015635",
					"max": "",
					"min": "",
					"name": "ending_at",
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
			"id": "pbc_4107461592",
			"indexes": [
				"CREATE UNIQUE INDEX ` + "`" + `idx_awawdwm982` + "`" + ` ON ` + "`" + SportMonksSeasonsCollectionName + "`" + ` (` + "`" + `sportmonks_season_id` + "`" + `)"
			],
			"listRule": "",
			"name": "sportmonks_seasons",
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

func DeleteSportMonksSeasonsCollection(app core.App) error {
	collection, err := app.FindCollectionByNameOrId("pbc_4107461592")
	if err != nil {
		return err
	}

	return app.Delete(collection)
}

func RegisterMigrationG1_SportMonksSeasonsCollection() {
	m.Register(CreateSportMonksSeasonsCollection, DeleteSportMonksSeasonsCollection)
}
