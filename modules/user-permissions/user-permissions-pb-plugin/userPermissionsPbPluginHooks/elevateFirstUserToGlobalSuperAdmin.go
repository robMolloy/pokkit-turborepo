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
	globalUserPermissionRecord, err := userPermissionsPbPluginHelpers.CreateGlobalUserPermissionRecordProxy(app)
	if err != nil {
		return fmt.Errorf("error creating globalUserPermissions record in elevateFirstUserToGlobalSuperAdmin: %w", err)
	}

	globalUserPermissionRecord.Set("id", record.Id())
	globalUserPermissionRecord.SetUserId(record.Id())
	globalUserPermissionRecord.SetRole("superadmin")
	globalUserPermissionRecord.SetStatus("approved")

	err = app.Save(globalUserPermissionRecord)
	if err != nil {
		return fmt.Errorf("error saving globalUserPermissions record in elevateFirstUserToGlobalSuperAdmin: %w", err)
	}

	return nil
}
