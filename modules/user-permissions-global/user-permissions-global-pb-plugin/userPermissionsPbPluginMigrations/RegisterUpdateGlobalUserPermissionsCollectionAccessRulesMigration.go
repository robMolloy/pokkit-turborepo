package userPermissionsPbPluginMigrations

import (
	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

// RegisterUpdateGlobalUserPermissionsCollectionAccessRulesMigration applies the
// v1.0.0 access spec to databases that already ran the original create migration.
func RegisterUpdateGlobalUserPermissionsCollectionAccessRulesMigration() {
	m.Register(func(app core.App) error {
		collection, err := app.FindCollectionByNameOrId("globalUserPermissions")
		if err != nil {
			return err
		}

		listRule := `@collection.globalUserPermissions.userId ?= @request.auth.id 
	&& @collection.globalUserPermissions.role ?= "superadmin"
	&& @collection.globalUserPermissions.status ?= "approved"
	&& userId ?!= @request.auth.id`
		viewRule := `@request.auth.id = userId
|| @collection.globalUserPermissions.userId ?= @request.auth.id 
	&& @collection.globalUserPermissions.role ?= "superadmin"
	&& @collection.globalUserPermissions.status ?= "approved"`
		createRule := `@request.auth.id != "" 
&& userId = @request.auth.id 
&& role = "standard" 
&& status = "pending" 
&& (
	@collection.globalUserPermissions.userId ?!= @request.auth.id 
	|| @collection.globalUserPermissions.id ?= id
)`
		updateRule := `@collection.globalUserPermissions.userId ?= @request.auth.id 
&& @collection.globalUserPermissions.role ?= "superadmin"
&& @collection.globalUserPermissions.status ?= "approved"
&& userId ?!= @request.auth.id 
`
		deleteRule := `@collection.globalUserPermissions.userId ?= @request.auth.id 
	&& @collection.globalUserPermissions.role ?= "superadmin"
	&& @collection.globalUserPermissions.status ?= "approved"
	&& userId ?!= @request.auth.id 
`

		collection.ListRule = &listRule
		collection.ViewRule = &viewRule
		collection.CreateRule = &createRule
		collection.UpdateRule = &updateRule
		collection.DeleteRule = &deleteRule

		return app.Save(collection)
	}, func(app core.App) error {
		collection, err := app.FindCollectionByNameOrId("globalUserPermissions")
		if err != nil {
			return err
		}

		listRule := `@request.auth.id = userId
|| @collection.globalUserPermissions.userId ?= @request.auth.id 
	&& @collection.globalUserPermissions.status ?= "approved"`
		viewRule := listRule
		createRule := `@collection.globalUserPermissions.userId ?= @request.auth.id 
&& @collection.globalUserPermissions.role ?= "superadmin"
&& @collection.globalUserPermissions.status ?= "approved"`
		updateRule := `@collection.globalUserPermissions.userId ?= @request.auth.id 
&& @collection.globalUserPermissions.role ?= "superadmin"
&& @collection.globalUserPermissions.status ?= "approved"
&& userId ?!= @request.auth.id 
`
		deleteRule := `@collection.globalUserPermissions.userId ?= @request.auth.id 
	&& @collection.globalUserPermissions.role ?= "superadmin"
	&& @collection.globalUserPermissions.status ?= "approved"
	&& userId ?!= @request.auth.id 
|| @collection.globalUserPermissions.userId ?= @request.auth.id 
	&& @collection.globalUserPermissions.role ?!= "superadmin"
	&& @collection.globalUserPermissions.status ?= "approved"
	&& userId ?= @request.auth.id 	
`

		collection.ListRule = &listRule
		collection.ViewRule = &viewRule
		collection.CreateRule = &createRule
		collection.UpdateRule = &updateRule
		collection.DeleteRule = &deleteRule

		return app.Save(collection)
	})
}