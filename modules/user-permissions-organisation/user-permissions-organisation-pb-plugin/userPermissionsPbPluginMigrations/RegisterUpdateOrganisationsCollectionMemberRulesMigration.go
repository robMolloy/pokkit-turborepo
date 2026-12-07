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
&& @collection.globalUserPermissions.status ?= "approved"
	|| @collection.organisationUserPermissions.userId ?= @request.auth.id 
&& @collection.organisationUserPermissions.status ?= "approved"
&& @collection.organisationUserPermissions.orgId ?= id`

		createRule := `@collection.globalUserPermissions.userId ?= @request.auth.id 
&& @collection.globalUserPermissions.role ?= "superadmin"
&& @collection.globalUserPermissions.status ?= "approved"`

		memberMutateRule := `@collection.organisationUserPermissions.userId ?= @request.auth.id 
&& @collection.organisationUserPermissions.role ?= "superadmin"
&& @collection.organisationUserPermissions.status ?= "approved"
&& @collection.organisationUserPermissions.orgId ?= id`

		collection.ListRule = &listViewRule
		collection.ViewRule = &listViewRule
		collection.CreateRule = &createRule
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

		createRule := `@collection.globalUserPermissions.userId ?= @request.auth.id 
&& @collection.globalUserPermissions.role ?= "superadmin"`

		collection.ListRule = &listViewRule
		collection.ViewRule = &listViewRule
		collection.CreateRule = &createRule
		collection.UpdateRule = &memberMutateRule
		collection.DeleteRule = &memberMutateRule

		return app.Save(collection)
	})
}