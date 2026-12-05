package userPermissionsPbPluginMigrations

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"

	"github.com/robMolloy/pokkit-turborepo/modules/user-permissions/user-permissions-pb-plugin/userPermissionsPbPluginRules"
)

func RegisterUpgradeOrganisationSuperadminRoleMigration() {
	m.Register(func(app pbCore.App) error {
		if err := upgradeOrganisationUserPermissionsCollection(app); err != nil {
			return err
		}
		return upgradeOrganisationsCollection(app)
	}, func(app pbCore.App) error {
		return nil
	})
}

func upgradeOrganisationUserPermissionsCollection(app pbCore.App) error {
	collection, err := app.FindCollectionByNameOrId("organisationUserPermissions")
	if err != nil {
		return fmt.Errorf("find organisationUserPermissions: %w", err)
	}

	if err := setSelectFieldValues(collection, "role", userPermissionsPbPluginRules.OrganisationUserPermissionsRoleValues); err != nil {
		return err
	}

	collection.ListRule = userPermissionsPbPluginRules.StrPtr(userPermissionsPbPluginRules.OrganisationUserPermissionsListRule)
	collection.ViewRule = userPermissionsPbPluginRules.StrPtr(userPermissionsPbPluginRules.OrganisationUserPermissionsViewRule)
	collection.CreateRule = userPermissionsPbPluginRules.StrPtr(userPermissionsPbPluginRules.OrganisationUserPermissionsCreateRule)
	collection.UpdateRule = userPermissionsPbPluginRules.StrPtr(userPermissionsPbPluginRules.OrganisationUserPermissionsUpdateRule)
	collection.DeleteRule = userPermissionsPbPluginRules.StrPtr(userPermissionsPbPluginRules.OrganisationUserPermissionsDeleteRule)

	return app.Save(collection)
}

func upgradeOrganisationsCollection(app pbCore.App) error {
	collection, err := app.FindCollectionByNameOrId("organisations")
	if err != nil {
		return fmt.Errorf("find organisations: %w", err)
	}

	collection.ListRule = userPermissionsPbPluginRules.StrPtr(userPermissionsPbPluginRules.OrganisationsListRule)
	collection.ViewRule = userPermissionsPbPluginRules.StrPtr(userPermissionsPbPluginRules.OrganisationsViewRule)
	collection.CreateRule = userPermissionsPbPluginRules.StrPtr(userPermissionsPbPluginRules.OrganisationsCreateRule)
	collection.UpdateRule = userPermissionsPbPluginRules.StrPtr(userPermissionsPbPluginRules.OrganisationsUpdateRule)
	collection.DeleteRule = userPermissionsPbPluginRules.StrPtr(userPermissionsPbPluginRules.OrganisationsDeleteRule)

	return app.Save(collection)
}

func setSelectFieldValues(collection *pbCore.Collection, fieldName string, values []string) error {
	field := collection.Fields.GetByName(fieldName)
	if field == nil {
		return fmt.Errorf("collection %q: field %q not found", collection.Name, fieldName)
	}
	selectField, ok := field.(*pbCore.SelectField)
	if !ok {
		return fmt.Errorf("collection %q: field %q is not a select field", collection.Name, fieldName)
	}
	selectField.Values = values
	return nil
}