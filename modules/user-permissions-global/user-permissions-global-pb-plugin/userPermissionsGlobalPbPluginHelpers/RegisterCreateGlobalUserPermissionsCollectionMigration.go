package userPermissionsGlobalPbPluginHelpers

import (
	"encoding/json/v2"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

func createGlobalUserPermissionsCollection(app core.App) error {
	jsonData := `{
    "id": "` + GlobalUserPermissionsCollectionId + `",
    "listRule": null,
    "viewRule": null,
    "createRule": null,
    "updateRule": null,
    "deleteRule": null,
    "name": "` + GlobalUserPermissionsCollectionName + `",
    "type": "base",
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
        "id": "select1466534506",
        "maxSelect": 1,
        "name": "role",
        "presentable": false,
        "required": true,
        "system": false,
        "type": "select",
        "values": ["standard", "admin", "superadmin"]
      },
      {
        "help": "",
        "hidden": false,
        "id": "select2063623452",
        "maxSelect": 1,
        "name": "status",
        "presentable": false,
        "required": true,
        "system": false,
        "type": "select",
        "values": ["blocked", "approved", "pending"]
      },
      {
        "cascadeDelete": true,
        "collectionId": "_pb_users_auth_",
        "help": "",
        "hidden": false,
        "id": "relation1689669068",
        "maxSelect": 1,
        "minSelect": 0,
        "name": "userId",
        "presentable": false,
        "required": true,
        "system": false,
        "type": "relation"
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
    "indexes": ["CREATE UNIQUE INDEX ` + "`" + `idx_qqz8nuv4j7` + "`" + ` ON ` + "`" + `globalUserPermissions` + "`" + ` (` + "`" + `userId` + "`" + `)"],
    "system": false
  }`

	collection := &core.Collection{}
	if err := json.Unmarshal([]byte(jsonData), &collection); err != nil {
		return err
	}

	return app.Save(collection)
}

func deleteGlobalUserPermissionsCollection(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(GlobalUserPermissionsCollectionId)
	if err != nil {
		return err
	}

	return app.Delete(collection)
}

func RegisterCreateGlobalUserPermissionsCollectionMigration() {
	m.Register(func(app core.App) error {
		return createGlobalUserPermissionsCollection(app)
	}, func(app core.App) error {
		return deleteGlobalUserPermissionsCollection(app)
	})
}
