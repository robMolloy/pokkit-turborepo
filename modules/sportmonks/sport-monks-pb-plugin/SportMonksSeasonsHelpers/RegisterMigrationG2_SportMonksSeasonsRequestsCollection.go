package SportMonksSeasonsHelpers

import (
	"encoding/json/v2"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

const SportMonksSeasonsRequestsCollectionId = "pbc_1167727905"
const SportMonksSeasonsRequestsCollectionName = "sportmonks_seasons_requests"

func CreateSportMonksSeasonsRequestsCollection(app core.App) error {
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
			"id": "` + SportMonksSeasonsRequestsCollectionId + `",
			"indexes": [],
			"listRule": "",
			"name": "` + SportMonksSeasonsRequestsCollectionName + `",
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

func DeleteSportMonksSeasonsRequestsCollection(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksSeasonsRequestsCollectionId)
	if err != nil {
		return err
	}

	return app.Delete(collection)
}

func RegisterMigrationG2_SportMonksSeasonsRequestsCollection() {
	m.Register(CreateSportMonksSeasonsRequestsCollection, DeleteSportMonksSeasonsRequestsCollection)
}
