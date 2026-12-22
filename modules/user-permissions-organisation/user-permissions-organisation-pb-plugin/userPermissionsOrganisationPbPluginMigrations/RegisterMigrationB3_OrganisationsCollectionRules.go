package userPermissionsOrganisationPbPluginMigrations

import (
	"encoding/json/v2"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

func UpdateOrganisationsCollectionRules(app core.App) error {
	collection, err := app.FindCollectionByNameOrId("pbc_1053844701")
	if err != nil {
		return err
	}

	if err := json.Unmarshal([]byte(`{
"listRule": "@collection.globalUserPermissions.userId ?= @request.auth.id \n&& @collection.globalUserPermissions.status ?= \"approved\"\n\t|| @collection.organisationUserPermissions.userId ?= @request.auth.id \n&& @collection.organisationUserPermissions.status ?= \"approved\"\n&& @collection.organisationUserPermissions.organisationId ?= id",
"viewRule": "@collection.globalUserPermissions.userId ?= @request.auth.id \n&& @collection.globalUserPermissions.status ?= \"approved\"\n\t|| @collection.organisationUserPermissions.userId ?= @request.auth.id \n&& @collection.organisationUserPermissions.status ?= \"approved\"\n&& @collection.organisationUserPermissions.organisationId ?= id",
"createRule": "@collection.globalUserPermissions.userId ?= @request.auth.id \n&& @collection.globalUserPermissions.role ?= \"superadmin\"\n&& @collection.globalUserPermissions.status ?= \"approved\"",
"updateRule": "@collection.organisationUserPermissions.userId ?= @request.auth.id \n&& @collection.organisationUserPermissions.role ?= \"superadmin\"\n&& @collection.organisationUserPermissions.status ?= \"approved\"\n&& @collection.organisationUserPermissions.organisationId ?= id",
"deleteRule": "@collection.organisationUserPermissions.userId ?= @request.auth.id \n&& @collection.organisationUserPermissions.role ?= \"superadmin\"\n&& @collection.organisationUserPermissions.status ?= \"approved\"\n&& @collection.organisationUserPermissions.organisationId ?= id"
}`), &collection); err != nil {
		return err
	}

	return app.Save(collection)
}

func RevertOrganisationsCollectionRules(app core.App) error {
	collection, err := app.FindCollectionByNameOrId("pbc_1053844701")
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

func RegisterMigrationB3_OrganisationsCollectionRules() {
	m.Register(UpdateOrganisationsCollectionRules, RevertOrganisationsCollectionRules)
}