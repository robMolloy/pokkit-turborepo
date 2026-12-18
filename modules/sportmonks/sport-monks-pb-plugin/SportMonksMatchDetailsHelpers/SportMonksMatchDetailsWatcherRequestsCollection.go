package SportMonksMatchDetailsHelpers

import (
	"encoding/json/v2"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

const SportMonksMatchDetailsWatcherRequestsCollectionId = "pbc_1167727914"
const SportMonksMatchDetailsWatcherRequestsCollectionName = "sportmonks_match_details_watcher_requests"

func CreateSportMonksMatchDetailsWatcherRequestsCollection(app core.App) error {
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
						"running"
					]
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
			"id": "` + SportMonksMatchDetailsWatcherRequestsCollectionId + `",
			"indexes": [],
			"listRule": "",
			"name": "` + SportMonksMatchDetailsWatcherRequestsCollectionName + `",
			"system": false,
			"type": "base",
			"updateRule": "",
			"viewRule": ""
		}`

	collection := &core.Collection{}
	if err := json.Unmarshal([]byte(jsonData), &collection); err != nil {
		return err
	}

	if err := app.Save(collection); err != nil {
		return err
	}

	existing, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsWatcherRequestsCollectionId)
	if err != nil {
		return err
	}

	changed := false
	if existing.Fields.GetByName("status") == nil {
		existing.Fields.Add(&core.SelectField{
			Name:   "status",
			Values: []string{"pending", "running"},
		})
		changed = true
	}
	if existing.Fields.GetByName("cronJobId") != nil {
		existing.Fields.RemoveByName("cronJobId")
		changed = true
	}
	if !changed {
		return nil
	}

	return app.Save(existing)
}

func DeleteSportMonksMatchDetailsWatcherRequestsCollection(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsWatcherRequestsCollectionId)
	if err != nil {
		return err
	}

	return app.Delete(collection)
}

func RegisterSportMonksMatchDetailsWatcherRequestsCollectionMigration() {
	m.Register(CreateSportMonksMatchDetailsWatcherRequestsCollection, DeleteSportMonksMatchDetailsWatcherRequestsCollection)
}