package userPermissionsPbPluginHooks

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"

	pocketbaseGoHelpers "github.com/robMolloy/pokkit-turborepo/modules/pocketbase-helpers/pocketbase-helpers-go"
	"github.com/robMolloy/pokkit-turborepo/modules/user-permissions/user-permissions-pb-plugin/userPermissionsPbPluginHelpers"
)

func getOldestUser(app pbCore.App) (*pocketbaseGoHelpers.UserRecordProxy, error) {
	records := []*pocketbaseGoHelpers.UserRecordProxy{}
	err := app.RecordQuery(pocketbaseGoHelpers.UsersCollectionName).OrderBy("created ASC").Limit(1).All(&records)
	if err != nil {
		return nil, fmt.Errorf("error querying users collection in getOldestUser: %w", err)
	}

	return records[0], nil
}

func elevateUserToGlobalSuperAdmin(app pbCore.App, record *pocketbaseGoHelpers.UserRecordProxy) error {
	collection, err := app.FindCollectionByNameOrId(
		userPermissionsPbPluginHelpers.GlobalUserPermissionsCollectionName,
	)
	if err != nil {
		return fmt.Errorf("error finding globalUserPermissions collection in elevateFirstUserToGlobalSuperAdmin: %w", err)
	}

	globalUserPermissionRecord := pbCore.NewRecord(collection)
	globalUserPermissionRecord.Set("id", record.Id())
	globalUserPermissionRecord.Set("userId", record.Id())
	globalUserPermissionRecord.Set("role", "superadmin")
	globalUserPermissionRecord.Set("status", "approved")

	err = app.Save(globalUserPermissionRecord)
	if err != nil {
		return fmt.Errorf("error saving globalUserPermissions record in elevateFirstUserToGlobalSuperAdmin: %w", err)
	}

	return nil
}
