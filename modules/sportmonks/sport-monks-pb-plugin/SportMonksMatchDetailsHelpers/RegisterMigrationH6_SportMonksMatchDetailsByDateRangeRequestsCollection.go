package SportMonksMatchDetailsHelpers

import (
	"encoding/json/v2"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

const SportMonksMatchDetailsByDateRangeRequestsCollectionId = "pbc_1167727915"
const SportMonksMatchDetailsByDateRangeRequestsCollectionName = "sportmonks_match_details_by_date_range_requests"

func CreateSportMonksMatchDetailsByDateRangeRequestsCollection(app core.App) error {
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
					"id": "date4892015634",
					"max": "",
					"min": "",
					"name": "starting_at",
					"presentable": false,
					"required": true,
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
					"required": true,
					"system": false,
					"type": "date"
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
			"id": "` + SportMonksMatchDetailsByDateRangeRequestsCollectionId + `",
			"indexes": [],
			"listRule": "",
			"name": "` + SportMonksMatchDetailsByDateRangeRequestsCollectionName + `",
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

func DeleteSportMonksMatchDetailsByDateRangeRequestsCollection(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsByDateRangeRequestsCollectionId)
	if err != nil {
		return err
	}

	return app.Delete(collection)
}

func RegisterMigrationH6_SportMonksMatchDetailsByDateRangeRequestsCollection() {
	m.Register(CreateSportMonksMatchDetailsByDateRangeRequestsCollection, DeleteSportMonksMatchDetailsByDateRangeRequestsCollection)
}
