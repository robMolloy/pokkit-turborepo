package SportMonksTeamsHelpers

import (
	"encoding/json/v2"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

const SportMonksTeamsBySeasonIdRequestsCollectionId = "pbc_1167727910"
const SportMonksTeamsBySeasonIdRequestsCollectionName = "sportmonks_teams_by_season_id_requests"

func CreateSportMonksTeamsBySeasonIdRequestsCollection(app core.App) error {
	jsonData := `{
			"createRule": "@collection.globalUserPermissions.userId ?= @request.auth.id \n&& @collection.globalUserPermissions.role ?= \"superadmin\"\n&& @collection.globalUserPermissions.status ?= \"approved\"",
			"deleteRule": null,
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
					"id": "number1011161192",
					"max": null,
					"min": null,
					"name": "sportmonks_seasonId",
					"onlyInt": true,
					"presentable": false,
					"required": true,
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
			"id": "` + SportMonksTeamsBySeasonIdRequestsCollectionId + `",
			"indexes": [],
			"listRule": "",
			"name": "` + SportMonksTeamsBySeasonIdRequestsCollectionName + `",
			"system": false,
			"type": "base",
			"updateRule": "@collection.globalUserPermissions.userId ?= @request.auth.id \n&& @collection.globalUserPermissions.role ?= \"superadmin\"\n&& @collection.globalUserPermissions.status ?= \"approved\"",
			"viewRule": ""
		}`

	collection := &core.Collection{}
	if err := json.Unmarshal([]byte(jsonData), &collection); err != nil {
		return err
	}

	return app.Save(collection)
}

func DeleteSportMonksTeamsBySeasonIdRequestsCollection(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksTeamsBySeasonIdRequestsCollectionId)
	if err != nil {
		return err
	}

	return app.Delete(collection)
}

func RegisterMigrationI2_SportMonksTeamsBySeasonIdRequestsCollection() {
	m.Register(CreateSportMonksTeamsBySeasonIdRequestsCollection, DeleteSportMonksTeamsBySeasonIdRequestsCollection)
}