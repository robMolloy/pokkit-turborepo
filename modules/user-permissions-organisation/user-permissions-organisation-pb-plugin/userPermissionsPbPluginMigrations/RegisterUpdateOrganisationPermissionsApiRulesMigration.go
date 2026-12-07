package userPermissionsPbPluginMigrations

import (
	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

// RegisterUpdateOrganisationPermissionsApiRulesMigration reapplies API rules for existing
// databases that already ran earlier collection migrations with legacy admin-based rules.
func RegisterUpdateOrganisationPermissionsApiRulesMigration() {
	m.Register(func(app core.App) error {
		organisations, err := app.FindCollectionByNameOrId("organisations")
		if err != nil {
			return err
		}

		orgListView := organisationsCollectionListViewRule
		orgMutate := organisationsCollectionUpdateDeleteRule
		organisations.ListRule = &orgListView
		organisations.ViewRule = &orgListView
		organisations.UpdateRule = &orgMutate
		organisations.DeleteRule = &orgMutate

		if err := app.Save(organisations); err != nil {
			return err
		}

		orgUserPerms, err := app.FindCollectionByNameOrId("organisationUserPermissions")
		if err != nil {
			return err
		}

		oupListView := organisationUserPermissionsListViewRule
		oupCreate := organisationUserPermissionsCreateRule
		oupUpdate := organisationUserPermissionsUpdateRule
		oupDelete := organisationUserPermissionsDeleteRule
		orgUserPerms.ListRule = &oupListView
		orgUserPerms.ViewRule = &oupListView
		orgUserPerms.CreateRule = &oupCreate
		orgUserPerms.UpdateRule = &oupUpdate
		orgUserPerms.DeleteRule = &oupDelete

		return app.Save(orgUserPerms)
	}, func(app core.App) error {
		// Rollback is a no-op: prior rule shapes are environment-specific.
		return nil
	})
}