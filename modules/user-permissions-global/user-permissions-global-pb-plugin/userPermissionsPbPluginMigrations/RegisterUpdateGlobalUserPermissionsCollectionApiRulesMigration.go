package userPermissionsPbPluginMigrations

import (
	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

func RegisterUpdateGlobalUserPermissionsCollectionApiRulesMigration() {
	m.Register(func(app core.App) error {
		collection, err := app.FindCollectionByNameOrId("globalUserPermissions")
		if err != nil {
			return err
		}

		listViewRule := globalUserPermissionsListRule
		collection.ListRule = &listViewRule
		collection.ViewRule = &listViewRule

		createRule := globalUserPermissionsCreateRule
		collection.CreateRule = &createRule

		updateRule := globalUserPermissionsUpdateRule
		collection.UpdateRule = &updateRule

		deleteRule := globalUserPermissionsDeleteRule
		collection.DeleteRule = &deleteRule

		return app.Save(collection)
	}, func(app core.App) error {
		collection, err := app.FindCollectionByNameOrId("globalUserPermissions")
		if err != nil {
			return err
		}

		listViewRule := "@request.auth.id = userId\n|| @collection.globalUserPermissions.userId ?= @request.auth.id \n\t&& @collection.globalUserPermissions.status ?= \"approved\" \n|| @collection.globalUserPermissions.userId ?= @request.auth.id \n\t&& @collection.globalUserPermissions.role ?= \"superadmin\""
		collection.ListRule = &listViewRule
		collection.ViewRule = &listViewRule

		createRule := "@collection.globalUserPermissions.userId ?= @request.auth.id && \n@collection.globalUserPermissions.role ?= \"superadmin\""
		collection.CreateRule = &createRule

		updateRule := "@collection.globalUserPermissions.userId ?= @request.auth.id \n&& @collection.globalUserPermissions.role ?= \"superadmin\"\n&& userId ?!= @request.auth.id \n"
		collection.UpdateRule = &updateRule

		deleteRule := "@collection.globalUserPermissions.userId ?= @request.auth.id \n\t&& @collection.globalUserPermissions.role ?= \"superadmin\"\n\t&& userId ?!= @request.auth.id \n|| @collection.globalUserPermissions.userId ?= @request.auth.id \n\t&& @collection.globalUserPermissions.role ?!= \"superadmin\"\n\t&& @collection.globalUserPermissions.status ?= \"approved\"\n\t&& userId ?= @request.auth.id \t\n"
		collection.DeleteRule = &deleteRule

		return app.Save(collection)
	})
}