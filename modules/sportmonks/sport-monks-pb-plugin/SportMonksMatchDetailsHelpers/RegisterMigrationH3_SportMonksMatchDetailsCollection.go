package SportMonksMatchDetailsHelpers

import (
	"encoding/json/v2"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

const SportMonksMatchDetailsCollectionId = "pbc_1167727909"
const SportMonksMatchDetailsCollectionName = "sportmonks_match_details"

func CreateSportMonksMatchDetailsCollection(app core.App) error {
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
					"id": "text8271043962",
					"max": 0,
					"min": 0,
					"name": "home_team_id",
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
					"id": "text9382154073",
					"max": 0,
					"min": 0,
					"name": "away_team_id",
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
					"id": "number2219847649",
					"max": null,
					"min": null,
					"name": "home_team_score",
					"onlyInt": false,
					"presentable": false,
					"required": false,
					"system": false,
					"type": "number"
				},
				{
					"help": "",
					"hidden": false,
					"id": "number878773074",
					"max": null,
					"min": null,
					"name": "away_team_score",
					"onlyInt": false,
					"presentable": false,
					"required": false,
					"system": false,
					"type": "number"
				},
				{
					"autogeneratePattern": "",
					"help": "",
					"hidden": false,
					"id": "text4729183650",
					"max": 0,
					"min": 0,
					"name": "home_team_goals",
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
					"id": "text5830294761",
					"max": 0,
					"min": 0,
					"name": "away_team_goals",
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
					"id": "select5184729031",
					"maxSelect": 0,
					"name": "play_status",
					"presentable": false,
					"required": false,
					"system": false,
					"type": "select",
					"values": [
						"in play",
						"not in play",
						"HT",
						"FT"
					]
				},
				{
					"autogeneratePattern": "",
					"help": "",
					"hidden": false,
					"id": "text6273910482",
					"max": 0,
					"min": 0,
					"name": "match_time",
					"pattern": "",
					"presentable": false,
					"primaryKey": false,
					"required": false,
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
			"id": "` + SportMonksMatchDetailsCollectionId + `",
			"indexes": [
				"CREATE UNIQUE INDEX ` + "`" + `idx_7g9x29hfb6` + "`" + ` ON ` + "`" + SportMonksMatchDetailsCollectionName + "`" + ` (` + "`" + `sportmonks_fixture_id` + "`" + `)"
			],
			"listRule": "",
			"name": "` + SportMonksMatchDetailsCollectionName + `",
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

func DeleteSportMonksMatchDetailsCollection(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsCollectionId)
	if err != nil {
		return err
	}

	return app.Delete(collection)
}

func RegisterMigrationH3_SportMonksMatchDetailsCollection() {
	m.Register(CreateSportMonksMatchDetailsCollection, DeleteSportMonksMatchDetailsCollection)
}
