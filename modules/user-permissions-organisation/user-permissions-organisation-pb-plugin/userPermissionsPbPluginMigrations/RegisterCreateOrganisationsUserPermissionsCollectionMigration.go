package userPermissionsPbPluginMigrations

import (
	"encoding/json/v2"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

func RegisterCreateOrganisationsUserPermissionsCollectionMigration() {
	m.Register(func(app core.App) error {
		jsonData := `{
    "id": "pbc_230240349",
    "listRule": "@request.auth.id ?= userId\n\t|| @collection.organisationUserPermissions.userId ?= @request.auth.id \n&& @collection.organisationUserPermissions.status ?= \"approved\"\n&& @collection.organisationUserPermissions.orgId ?= orgId",
    "viewRule": "@request.auth.id ?= userId\n\t|| @collection.organisationUserPermissions.userId ?= @request.auth.id \n&& @collection.organisationUserPermissions.status ?= \"approved\"\n&& @collection.organisationUserPermissions.orgId ?= orgId",
    "createRule": "@request.auth.id != \"\" \n&& (\n\t(\n\t\tuserId = @request.auth.id \n\t\t&& role = \"standard\" \n\t\t&& status = \"pending\" \n\t\t&& @collection.globalUserPermissions.userId ?= @request.auth.id \n\t\t&& @collection.globalUserPermissions.status ?= \"approved\"\n\t)\n\t|| (\n\t\t@collection.organisationUserPermissions.userId ?= @request.auth.id \n\t\t&& @collection.organisationUserPermissions.role ?= \"superadmin\"\n\t\t&& @collection.organisationUserPermissions.status ?= \"approved\"\n\t\t&& @collection.organisationUserPermissions.orgId ?= orgId\n\t\t&& @collection.organisationUserPermissions.userId ?!= userId\n\t)\n)",
    "updateRule": "@collection.organisationUserPermissions.userId ?= @request.auth.id \n&& @collection.organisationUserPermissions.role ?= \"superadmin\"\n&& @collection.organisationUserPermissions.status ?= \"approved\"\n&& @collection.organisationUserPermissions.orgId ?= orgId\n&& @collection.organisationUserPermissions.userId ?!= userId\n&& @request.body.orgId = orgId\n&& @request.body.userId:changed = false\n",
    "deleteRule": "@collection.organisationUserPermissions.userId ?= @request.auth.id \n&& @collection.organisationUserPermissions.role ?= \"superadmin\"\n&& @collection.organisationUserPermissions.status ?= \"approved\"\n&& @collection.organisationUserPermissions.orgId ?= orgId\n&& @collection.organisationUserPermissions.userId ?!= userId\n",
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
        "name": "orgId",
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
      "CREATE UNIQUE INDEX ` + "`" + `idx_2ag063yzee` + "`" + ` ON ` + "`" + `organisationUserPermissions` + "`" + ` (\n  ` + "`" + `orgId` + "`" + `,\n  ` + "`" + `userId` + "`" + `\n)"
    ],
    "system": false
  }`

		collection := &core.Collection{}
		if err := json.Unmarshal([]byte(jsonData), &collection); err != nil {
			return err
		}

		if err := app.Save(collection); err != nil {
			return err
		}

		organisations, err := app.FindCollectionByNameOrId("organisations")
		if err != nil {
			return err
		}

		orgListViewRule := `@collection.globalUserPermissions.userId ?= @request.auth.id 
&& @collection.globalUserPermissions.status ?= "approved"
	|| @collection.organisationUserPermissions.userId ?= @request.auth.id 
&& @collection.organisationUserPermissions.status ?= "approved"
&& @collection.organisationUserPermissions.orgId ?= id`

		orgCreateRule := `@collection.globalUserPermissions.userId ?= @request.auth.id 
&& @collection.globalUserPermissions.role ?= "superadmin"
&& @collection.globalUserPermissions.status ?= "approved"`

		orgMemberMutateRule := `@collection.organisationUserPermissions.userId ?= @request.auth.id 
&& @collection.organisationUserPermissions.role ?= "superadmin"
&& @collection.organisationUserPermissions.status ?= "approved"
&& @collection.organisationUserPermissions.orgId ?= id`

		organisations.ListRule = &orgListViewRule
		organisations.ViewRule = &orgListViewRule
		organisations.CreateRule = &orgCreateRule
		organisations.UpdateRule = &orgMemberMutateRule
		organisations.DeleteRule = &orgMemberMutateRule

		return app.Save(organisations)
	}, func(app core.App) error {
		organisations, err := app.FindCollectionByNameOrId("organisations")
		if err != nil {
			return err
		}

		orgListViewRule := `@collection.globalUserPermissions.userId ?= @request.auth.id 
&& @collection.globalUserPermissions.status ?= "approved"`

		orgCreateRule := `@collection.globalUserPermissions.userId ?= @request.auth.id 
&& @collection.globalUserPermissions.role ?= "superadmin"
&& @collection.globalUserPermissions.status ?= "approved"`

		organisations.ListRule = &orgListViewRule
		organisations.ViewRule = &orgListViewRule
		organisations.CreateRule = &orgCreateRule
		organisations.UpdateRule = nil
		organisations.DeleteRule = nil

		if err := app.Save(organisations); err != nil {
			return err
		}

		collection, err := app.FindCollectionByNameOrId("pbc_230240349")
		if err != nil {
			return err
		}

		return app.Delete(collection)
	})
}
