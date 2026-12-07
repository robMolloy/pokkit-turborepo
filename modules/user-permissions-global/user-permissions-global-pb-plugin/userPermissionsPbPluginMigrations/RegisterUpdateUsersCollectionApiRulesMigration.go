package userPermissionsPbPluginMigrations

import (
	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
	pocketbaseGoHelpers "github.com/robMolloy/pokkit-turborepo/modules/pocketbase-helpers/pocketbase-helpers-go"
)

// RegisterUpdateUsersCollectionApiRulesMigration sets users collection API rules so global
// superadmins (any approval status) can create, update, and delete other user records while
// list/view stay on default PocketBase behaviour (own record only).
func RegisterUpdateUsersCollectionApiRulesMigration() {
	m.Register(func(app core.App) error {
		collection, err := app.FindCollectionByNameOrId(pocketbaseGoHelpers.UsersCollectionName)
		if err != nil {
			return err
		}

		listViewOwnOnly := `id = @request.auth.id`
		openCreate := ``
		superadminManageOthers := `id = @request.auth.id
|| @collection.globalUserPermissions.userId ?= @request.auth.id && @collection.globalUserPermissions.role ?= "superadmin"`

		collection.ListRule = &listViewOwnOnly
		collection.ViewRule = &listViewOwnOnly
		collection.CreateRule = &openCreate
		collection.UpdateRule = &superadminManageOthers
		collection.DeleteRule = &superadminManageOthers

		return app.Save(collection)
	}, func(app core.App) error {
		collection, err := app.FindCollectionByNameOrId(pocketbaseGoHelpers.UsersCollectionName)
		if err != nil {
			return err
		}

		listViewOwnOnly := `id = @request.auth.id`
		openCreate := ``
		updateDeleteOwnOnly := `id = @request.auth.id`

		collection.ListRule = &listViewOwnOnly
		collection.ViewRule = &listViewOwnOnly
		collection.CreateRule = &openCreate
		collection.UpdateRule = &updateDeleteOwnOnly
		collection.DeleteRule = &updateDeleteOwnOnly

		return app.Save(collection)
	})
}