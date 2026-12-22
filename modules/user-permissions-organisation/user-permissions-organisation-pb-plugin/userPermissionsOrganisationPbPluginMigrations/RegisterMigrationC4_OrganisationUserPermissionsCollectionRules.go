package userPermissionsOrganisationPbPluginMigrations

import (
	"encoding/json/v2"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

func UpdateOrganisationUserPermissionsCollectionRules(app core.App) error {
	collection, err := app.FindCollectionByNameOrId("pbc_230240349")
	if err != nil {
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
}

func RevertOrganisationUserPermissionsCollectionRules(app core.App) error {
	collection, err := app.FindCollectionByNameOrId("pbc_230240349")
	if err != nil {
		return err
	}

	if err := json.Unmarshal([]byte(`{
"createRule": null,
"deleteRule": null,
"listRule": null,
"updateRule": null,
"viewRule": null
}`), &collection); err != nil {
		return err
	}

	return app.Save(collection)
}

func RegisterMigrationC4_OrganisationUserPermissionsCollectionRules() {
	m.Register(UpdateOrganisationUserPermissionsCollectionRules, RevertOrganisationUserPermissionsCollectionRules)
}