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

		listViewRule := organisationsCollectionListViewRule
		memberMutateRule := organisationsCollectionUpdateDeleteRule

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
&& @collection.globalUserPermissions.status ?= "approved"`

		collection.ListRule = &listViewRule
		collection.ViewRule = &listViewRule
		collection.UpdateRule = nil
		collection.DeleteRule = nil

		return app.Save(collection)
	})
}