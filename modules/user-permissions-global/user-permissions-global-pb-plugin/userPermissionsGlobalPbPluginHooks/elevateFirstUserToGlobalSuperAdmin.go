package userPermissionsGlobalPbPluginHooks

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"

	pocketbaseGoHelpers "github.com/robMolloy/pokkit-turborepo/modules/pocketbase-helpers/pocketbase-helpers-go"
	"github.com/robMolloy/pokkit-turborepo/modules/user-permissions-global/user-permissions-global-pb-plugin/userPermissionsGlobalPbPluginHelpers"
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
	globalUserPermissionRecordProxy, err := userPermissionsGlobalPbPluginHelpers.CreateGlobalUserPermissionRecordProxy(app)
	if err != nil {
		return fmt.Errorf("userPermissionsGlobalPbPluginHelpers.CreateGlobalUserPermissionRecordProxy: %w", err)
	}

	userId := record.Id()
	globalUserPermissionRecordProxy.Set("id", userId)
	globalUserPermissionRecordProxy.SetUserId(userId)
	globalUserPermissionRecordProxy.SetRole("superadmin")
	globalUserPermissionRecordProxy.SetStatus("approved")

	err = app.Save(globalUserPermissionRecordProxy)
	if err != nil {
		return fmt.Errorf("error saving globalUserPermissions record in elevateFirstUserToGlobalSuperAdmin: %w", err)
	}

	return nil
}
