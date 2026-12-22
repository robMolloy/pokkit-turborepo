package userPermissionsOrganisationPbPluginMigrations

import (
	"encoding/json/v2"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

func CreateOrganisationUserPermissionsCollection(app core.App) error {
	jsonData := `{
    "id": "pbc_230240349",
    "listRule": null,
    "viewRule": null,
    "createRule": null,
    "updateRule": null,
    "deleteRule": null,
    "name": "organisationUserPermissions",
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
        "cascadeDelete": true,
        "collectionId": "pbc_1053844701",
        "help": "",
        "hidden": false,
        "id": "relation982184766",
        "maxSelect": 1,
        "minSelect": 0,
        "name": "organisationId",
        "presentable": false,
        "required": true,
        "system": false,
        "type": "relation"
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
    "indexes": [
      "CREATE UNIQUE INDEX ` + "`" + `idx_2ag063yzee` + "`" + ` ON ` + "`" + `organisationUserPermissions` + "`" + ` (\n  ` + "`" + `organisationId` + "`" + `,\n  ` + "`" + `userId` + "`" + `\n)"
    ],
    "system": false
  }`

	collection := &core.Collection{}
	if err := json.Unmarshal([]byte(jsonData), &collection); err != nil {
		return err
	}

	return app.Save(collection)
}

func DeleteOrganisationUserPermissionsCollection(app core.App) error {
	collection, err := app.FindCollectionByNameOrId("pbc_230240349")
	if err != nil {
		return err
	}

	return app.Delete(collection)
}

func RegisterMigrationB2_OrganisationUserPermissionsCollection() {
	m.Register(CreateOrganisationUserPermissionsCollection, DeleteOrganisationUserPermissionsCollection)
}