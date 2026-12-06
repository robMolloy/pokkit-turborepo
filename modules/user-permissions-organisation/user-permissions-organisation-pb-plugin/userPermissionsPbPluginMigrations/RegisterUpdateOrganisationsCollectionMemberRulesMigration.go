package userPermissionsPbPluginMigrations

import (
	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

func RegisterUpdateOrganisationsCollectionMemberRulesMigration() {
	m.Register(func(app core.App) error {
		collection, err := app.FindCollectionByNameOrId("organisations")
		if err != nil {
			return err
		}

		listViewRule := `@collection.globalUserPermissions.userId ?= @request.auth.id 
&& @collection.globalUserPermissions.role ?= "superadmin"
	|| @collection.globalUserPermissions.userId ?= @request.auth.id 
&& @collection.globalUserPermissions.status ?= "approved"
	|| @collection.organisationUserPermissions.userId ?= @request.auth.id 
&& @collection.organisationUserPermissions.status ?= "approved"
&& @collection.organisationUserPermissions.orgId ?= id
	|| @collection.organisationUserPermissions.userId ?= @request.auth.id 
&& @collection.organisationUserPermissions.role ?= "admin"
&& @collection.organisationUserPermissions.orgId ?= id`

		memberMutateRule := `@collection.globalUserPermissions.userId ?= @request.auth.id 
&& @collection.globalUserPermissions.role ?= "superadmin"
	|| @collection.organisationUserPermissions.userId ?= @request.auth.id 
&& @collection.organisationUserPermissions.role ?= "admin"
&& @collection.organisationUserPermissions.status ?= "approved"`

		collection.ListRule = &listViewRule
		collection.ViewRule = &listViewRule
		collection.UpdateRule = &memberMutateRule
		collection.DeleteRule = &memberMutateRule

		return app.Save(collection)
	}, func(app core.App) error {
		collection, err := app.FindCollectionByNameOrId("organisations")
		if err != nil {
			return err
		}

		listViewRule := `@collection.globalUserPermissions.userId ?= @request.auth.id 
&& @collection.globalUserPermissions.role ?= "superadmin"
	|| @collection.globalUserPermissions.userId ?= @request.auth.id 
&& @collection.globalUserPermissions.status ?= "approved"`

		superadminOnly := `@collection.globalUserPermissions.userId ?= @request.auth.id 
&& @collection.globalUserPermissions.role ?= "superadmin"`

		collection.ListRule = &listViewRule
		collection.ViewRule = &listViewRule
		collection.UpdateRule = &superadminOnly
		collection.DeleteRule = &superadminOnly

		return app.Save(collection)
	})
}