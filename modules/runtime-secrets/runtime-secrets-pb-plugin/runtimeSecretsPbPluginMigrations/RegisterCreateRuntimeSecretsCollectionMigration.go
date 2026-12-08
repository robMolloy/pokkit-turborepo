package runtimeSecretsPbPluginMigrations

import (
	"encoding/json/v2"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

func RegisterCreateRuntimeSecretsCollectionMigration() {
	m.Register(func(app core.App) error {
		jsonData := `{
    "id": "pbc_2680520508",
    "listRule": "@collection.runtimeSecrets.userId ?= @request.auth.id \n\t&& @collection.runtimeSecrets.role ?= \"superadmin\"\n\t&& @collection.runtimeSecrets.status ?= \"approved\"\n\t&& userId ?!= @request.auth.id",
    "viewRule": "@request.auth.id = userId\n|| @collection.runtimeSecrets.userId ?= @request.auth.id \n\t&& @collection.runtimeSecrets.role ?= \"superadmin\"\n\t&& @collection.runtimeSecrets.status ?= \"approved\"",
    "createRule": "@request.auth.id != \"\" \n&& (\n\t(\n\t\tuserId = @request.auth.id \n\t\t&& role = \"standard\" \n\t\t&& status = \"pending\" \n\t\t&& (\n\t\t\t@collection.runtimeSecrets.userId ?!= @request.auth.id \n\t\t\t|| @collection.runtimeSecrets.id ?= id\n\t\t)\n\t)\n\t|| (\n\t\t@collection.runtimeSecrets.userId ?= @request.auth.id \n\t\t&& @collection.runtimeSecrets.role ?= \"superadmin\"\n\t\t&& @collection.runtimeSecrets.status ?= \"approved\"\n\t\t&& userId ?!= @request.auth.id\n\t)\n)",
    "updateRule": "@collection.runtimeSecrets.userId ?= @request.auth.id \n&& @collection.runtimeSecrets.role ?= \"superadmin\"\n&& @collection.runtimeSecrets.status ?= \"approved\"\n&& userId ?!= @request.auth.id \n",
    "deleteRule": "@collection.runtimeSecrets.userId ?= @request.auth.id \n\t&& @collection.runtimeSecrets.role ?= \"superadmin\"\n\t&& @collection.runtimeSecrets.status ?= \"approved\"\n\t&& userId ?!= @request.auth.id \n",
    "name": "runtimeSecrets",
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
    "indexes": ["CREATE UNIQUE INDEX ` + "`" + `idx_qqz8nuv4j7` + "`" + ` ON ` + "`" + `runtimeSecrets` + "`" + ` (` + "`" + `userId` + "`" + `)"],
    "system": false
  }`

		collection := &core.Collection{}
		if err := json.Unmarshal([]byte(jsonData), &collection); err != nil {
			return err
		}

		return app.Save(collection)
	}, func(app core.App) error {
		collection, err := app.FindCollectionByNameOrId("pbc_2680520508")
		if err != nil {
			return err
		}

		return app.Delete(collection)
	})
}
