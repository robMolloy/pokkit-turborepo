package SportMonksRequestsHelpers

import (
	"encoding/json/v2"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

const SportMonksRequestsCollectionName = "sport_monks_requests"
const SportMonksRequestsCollectionId = "pbc_1680342683"

func CreateSportMonksRequestsCollection(app core.App) error {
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
					"id": "text3006721369",
					"max": 0,
					"min": 0,
					"name": "urlPath",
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
					"id": "json1048251387",
					"maxSize": 0,
					"name": "response",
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
			"id": "` + SportMonksRequestsCollectionId + `",
			"indexes": [],
			"listRule": "",
			"name": "` + SportMonksRequestsCollectionName + `",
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

func deleteSportMonksRequestsCollection(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksRequestsCollectionId)
	if err != nil {
		return err
	}

	return app.Delete(collection)
}

func RegisterSportMonksRequestsCollection() {
	m.Register(func(app core.App) error {
		return CreateSportMonksRequestsCollection(app)
	}, func(app core.App) error {
		return deleteSportMonksRequestsCollection(app)
	})
}
