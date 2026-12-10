package userPermissionsGlobalPbPluginHelpers

import (
	"encoding/json/v2"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

func updateGlobalUserPermissionsCollectionRules(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(GlobalUserPermissionsCollectionId)
	if err != nil {
		return err
	}

	if err := json.Unmarshal([]byte(`{
"listRule": "@collection.globalUserPermissions.userId ?= @request.auth.id \n\t&& @collection.globalUserPermissions.role ?= \"superadmin\"\n\t&& @collection.globalUserPermissions.status ?= \"approved\"\n\t&& userId ?!= @request.auth.id",
"viewRule": "@request.auth.id = userId\n|| @collection.globalUserPermissions.userId ?= @request.auth.id \n\t&& @collection.globalUserPermissions.role ?= \"superadmin\"\n\t&& @collection.globalUserPermissions.status ?= \"approved\"",
"createRule": "@request.auth.id != \"\" \n&& (\n\t(\n\t\tuserId = @request.auth.id \n\t\t&& role = \"standard\" \n\t\t&& status = \"pending\" \n\t\t&& (\n\t\t\t@collection.globalUserPermissions.userId ?!= @request.auth.id \n\t\t\t|| @collection.globalUserPermissions.id ?= id\n\t\t)\n\t)\n\t|| (\n\t\t@collection.globalUserPermissions.userId ?= @request.auth.id \n\t\t&& @collection.globalUserPermissions.role ?= \"superadmin\"\n\t\t&& @collection.globalUserPermissions.status ?= \"approved\"\n\t\t&& userId ?!= @request.auth.id\n\t)\n)",
"updateRule": "@collection.globalUserPermissions.userId ?= @request.auth.id \n&& @collection.globalUserPermissions.role ?= \"superadmin\"\n&& @collection.globalUserPermissions.status ?= \"approved\"\n&& userId ?!= @request.auth.id \n",
"deleteRule": "@collection.globalUserPermissions.userId ?= @request.auth.id \n\t&& @collection.globalUserPermissions.role ?= \"superadmin\"\n\t&& @collection.globalUserPermissions.status ?= \"approved\"\n\t&& userId ?!= @request.auth.id \n"
}`), &collection); err != nil {
		return err
	}

	return app.Save(collection)
}
func deleteGlobalUserPermissionsCollectionRules(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(GlobalUserPermissionsCollectionId)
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

func RegisterUpdateGlobalUserPermissionsCollectionRulesMigration() {
	m.Register(func(app core.App) error {
		return updateGlobalUserPermissionsCollectionRules(app)
	}, func(app core.App) error {
		return deleteGlobalUserPermissionsCollectionRules(app)
	})
}
