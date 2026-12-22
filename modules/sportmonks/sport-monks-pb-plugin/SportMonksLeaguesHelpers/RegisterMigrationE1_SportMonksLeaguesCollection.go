package SportMonksLeaguesHelpers

import (
	"encoding/json/v2"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

const SportMonksLeaguesCollectionId = "pbc_1215967322"
const SportMonksLeaguesCollectionName = "sportmonks_leagues"

func GetSportMonksLeaguesCollection(app core.App) (*core.Collection, error) {
	return app.FindCollectionByNameOrId(SportMonksLeaguesCollectionId)
}

func CreateSportMonksLeaguesCollection(app core.App) error {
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
					"autogeneratePattern": "",
					"help": "",
					"hidden": false,
					"id": "text3114135622",
					"max": 0,
					"min": 0,
					"name": "leagueName",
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
					"id": "number2865460757",
					"max": null,
					"min": null,
					"name": "sportmonks_leagueId",
					"onlyInt": true,
					"presentable": false,
					"required": false,
					"system": false,
					"type": "number"
				},
				{
					"exceptDomains": [],
					"help": "",
					"hidden": false,
					"id": "url2739435849",
					"name": "leagueImageUrl",
					"onlyDomains": [],
					"presentable": false,
					"required": false,
					"system": false,
					"type": "url"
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
			"id": "` + SportMonksLeaguesCollectionId + `",
			"indexes": [
				"CREATE UNIQUE INDEX ` + "`" + `idx_2unkn9gmxf` + "`" + ` ON ` + "`" + SportMonksLeaguesCollectionName + "`" + ` (` + "`" + `sportmonks_leagueId` + "`" + `)"
			],
			"listRule": "",
			"name": "` + SportMonksLeaguesCollectionName + `",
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

func DeleteSportMonksLeaguesCollection(app core.App) error {
	collection, err := GetSportMonksLeaguesCollection(app)
	if err != nil {
		return err
	}

	return app.Delete(collection)
}

func RegisterMigrationE1_SportMonksLeaguesCollection() {
	m.Register(CreateSportMonksLeaguesCollection, DeleteSportMonksLeaguesCollection)
}
