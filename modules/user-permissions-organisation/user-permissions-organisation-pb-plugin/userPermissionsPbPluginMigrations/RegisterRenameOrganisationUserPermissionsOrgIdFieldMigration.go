package userPermissionsPbPluginMigrations

import (
	"encoding/json/v2"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

// RegisterRenameOrganisationUserPermissionsOrgIdFieldMigration upgrades databases that
// were created before the relation field was renamed from orgId to organisationId.
func RegisterRenameOrganisationUserPermissionsOrgIdFieldMigration() {
	m.Register(func(app core.App) error {
		collection, err := app.FindCollectionByNameOrId("pbc_230240349")
		if err != nil {
			return err
		}

		field := collection.Fields.GetByName("orgId")
		if field == nil {
			return nil
		}

		field.SetName("organisationId")

		collection.RemoveIndex("idx_2ag063yzee")
		collection.AddIndex("idx_2ag063yzee", true, "`organisationId`, `userId`", "")

		if err := app.Save(collection); err != nil {
			return err
		}

		organisationsCollection, err := app.FindCollectionByNameOrId("pbc_1053844701")
		if err != nil {
			return err
		}

		if err := json.Unmarshal([]byte(`{
"listRule": "@collection.globalUserPermissions.userId ?= @request.auth.id \n&& @collection.globalUserPermissions.status ?= \"approved\"\n\t|| @collection.organisationUserPermissions.userId ?= @request.auth.id \n&& @collection.organisationUserPermissions.status ?= \"approved\"\n&& @collection.organisationUserPermissions.organisationId ?= id",
"viewRule": "@collection.globalUserPermissions.userId ?= @request.auth.id \n&& @collection.globalUserPermissions.status ?= \"approved\"\n\t|| @collection.organisationUserPermissions.userId ?= @request.auth.id \n&& @collection.organisationUserPermissions.status ?= \"approved\"\n&& @collection.organisationUserPermissions.organisationId ?= id",
"createRule": "@collection.globalUserPermissions.userId ?= @request.auth.id \n&& @collection.globalUserPermissions.role ?= \"superadmin\"\n&& @collection.globalUserPermissions.status ?= \"approved\"",
"updateRule": "@collection.organisationUserPermissions.userId ?= @request.auth.id \n&& @collection.organisationUserPermissions.role ?= \"superadmin\"\n&& @collection.organisationUserPermissions.status ?= \"approved\"\n&& @collection.organisationUserPermissions.organisationId ?= id",
"deleteRule": "@collection.organisationUserPermissions.userId ?= @request.auth.id \n&& @collection.organisationUserPermissions.role ?= \"superadmin\"\n&& @collection.organisationUserPermissions.status ?= \"approved\"\n&& @collection.organisationUserPermissions.organisationId ?= id"
}`), &organisationsCollection); err != nil {
			return err
		}

		if err := app.Save(organisationsCollection); err != nil {
			return err
		}

		if err := json.Unmarshal([]byte(`{
"listRule": "@request.auth.id ?= userId\n\t|| @collection.organisationUserPermissions.userId ?= @request.auth.id \n&& @collection.organisationUserPermissions.status ?= \"approved\"\n&& @collection.organisationUserPermissions.organisationId ?= organisationId",
"viewRule": "@request.auth.id ?= userId\n\t|| @collection.organisationUserPermissions.userId ?= @request.auth.id \n&& @collection.organisationUserPermissions.status ?= \"approved\"\n&& @collection.organisationUserPermissions.organisationId ?= organisationId",
"createRule": "@request.auth.id != \"\" \n&& (\n\t(\n\t\tuserId = @request.auth.id \n\t\t&& role = \"standard\" \n\t\t&& status = \"pending\" \n\t\t&& @collection.globalUserPermissions.userId ?= @request.auth.id \n\t\t&& @collection.globalUserPermissions.status ?= \"approved\"\n\t)\n\t|| (\n\t\t@collection.organisationUserPermissions.userId ?= @request.auth.id \n\t\t&& @collection.organisationUserPermissions.role ?= \"superadmin\"\n\t\t&& @collection.organisationUserPermissions.status ?= \"approved\"\n\t\t&& @collection.organisationUserPermissions.organisationId ?= organisationId\n\t\t&& userId ?!= @request.auth.id\n\t)\n)",
"updateRule": "@collection.organisationUserPermissions.userId ?= @request.auth.id \n&& @collection.organisationUserPermissions.role ?= \"superadmin\"\n&& @collection.organisationUserPermissions.status ?= \"approved\"\n&& @collection.organisationUserPermissions.organisationId ?= organisationId\n&& @collection.organisationUserPermissions.userId ?!= userId\n&& @request.body.organisationId = organisationId\n&& @request.body.userId:changed = false\n",
"deleteRule": "@collection.organisationUserPermissions.userId ?= @request.auth.id \n&& @collection.organisationUserPermissions.role ?= \"superadmin\"\n&& @collection.organisationUserPermissions.status ?= \"approved\"\n&& @collection.organisationUserPermissions.organisationId ?= organisationId\n&& @collection.organisationUserPermissions.userId ?!= userId\n"
}`), &collection); err != nil {
			return err
		}

		return app.Save(collection)
	}, func(app core.App) error {
		return nil
	})
}