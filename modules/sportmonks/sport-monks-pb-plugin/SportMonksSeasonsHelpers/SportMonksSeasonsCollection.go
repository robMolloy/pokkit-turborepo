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
			"createRule": null,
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
					"id": "json1795630405",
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
			"id": "pbc_4107461592",
			"indexes": [],
			"listRule": null,
			"name": "sportmonks_seasons",
			"system": false,
			"type": "base",
			"updateRule": null,
			"viewRule": null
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

func RegisterSportMonksSeasonsCollectionMigration() {
	m.Register(CreateSportMonksSeasonsCollection, DeleteSportMonksSeasonsCollection)
}
