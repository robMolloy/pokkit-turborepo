package SportMonksStandingsHelpers

import (
	"encoding/json/v2"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

const SportMonksStandingsCollectionId = "pbc_1167727816"
const SportMonksStandingsCollectionName = "sportmonks_standings"

func GetSportMonksStandingsCollection(app core.App) (*core.Collection, error) {
	return app.FindCollectionByNameOrId(SportMonksStandingsCollectionId)
}

func CreateSportMonksStandingsCollection(app core.App) error {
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
					"id": "number2865460757",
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
					"help": "",
					"hidden": false,
					"id": "number5214838042",
					"max": null,
					"min": null,
					"name": "sportmonks_participant_id",
					"onlyInt": true,
					"presentable": false,
					"required": false,
					"system": false,
					"type": "number"
				},
				{
					"help": "",
					"hidden": false,
					"id": "number904731987",
					"max": null,
					"min": null,
					"name": "position",
					"onlyInt": true,
					"presentable": false,
					"required": false,
					"system": false,
					"type": "number"
				},
				{
					"help": "",
					"hidden": false,
					"id": "number1829467351",
					"max": null,
					"min": null,
					"name": "points",
					"onlyInt": true,
					"presentable": false,
					"required": false,
					"system": false,
					"type": "number"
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
			"id": "` + SportMonksStandingsCollectionId + `",
			"indexes": [
				"CREATE UNIQUE INDEX ` + "`" + `idx_standings_season_participant` + "`" + ` ON ` + "`" + SportMonksStandingsCollectionName + "`" + ` (` + "`" + `sportmonks_season_id` + "`" + `, ` + "`" + `sportmonks_participant_id` + "`" + `)"
			],
			"listRule": "",
			"name": "` + SportMonksStandingsCollectionName + `",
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

func DeleteSportMonksStandingsCollection(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksStandingsCollectionId)
	if err != nil {
		return err
	}

	return app.Delete(collection)
}

func RegisterMigrationJ1_SportMonksStandingsCollection() {
	m.Register(CreateSportMonksStandingsCollection, DeleteSportMonksStandingsCollection)
}
