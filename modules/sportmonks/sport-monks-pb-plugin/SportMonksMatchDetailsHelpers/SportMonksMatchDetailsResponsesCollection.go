package SportMonksMatchDetailsHelpers

import (
	"encoding/json/v2"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

const SportMonksMatchDetailsResponsesCollectionId = "pbc_1167727908"
const SportMonksMatchDetailsResponsesCollectionName = "sportmonks_match_details_responses"

func CreateSportMonksMatchDetailsResponsesCollection(app core.App) error {
	if _, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsResponsesCollectionId); err == nil {
		return nil
	}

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
					"id": "select2063623453",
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
					"collectionId": "` + SportMonksMatchDetailsByFixtureIdRequestsCollectionId + `",
					"help": "",
					"hidden": false,
					"id": "relation2861453935",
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
					"id": "json2252687306",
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
			"id": "` + SportMonksMatchDetailsResponsesCollectionId + `",
			"indexes": [],
			"listRule": "",
			"name": "` + SportMonksMatchDetailsResponsesCollectionName + `",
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

func DeleteSportMonksMatchDetailsResponsesCollection(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsResponsesCollectionId)
	if err != nil {
		return err
	}

	return app.Delete(collection)
}

func RegisterSportMonksMatchDetailsResponsesCollectionMigration() {
	m.Register(
		CreateSportMonksMatchDetailsResponsesCollection,
		DeleteSportMonksMatchDetailsResponsesCollection,
		"RegisterMigration2_SportMonksMatchDetailsByFixtureIdResponsesCollection.go",
	)
	m.Register(
		CreateSportMonksMatchDetailsResponsesCollection,
		DeleteSportMonksMatchDetailsResponsesCollection,
		"RegisterMigration2_SportMonksMatchDetailSingularResponsesCollection.go",
	)
}