package userPermissionsPbPluginHooks

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"

	pocketbaseGoHelpers "github.com/robMolloy/pokkit-turborepo/modules/pocketbase-helpers/pocketbase-helpers-go"
	"github.com/robMolloy/pokkit-turborepo/modules/user-permissions/user-permissions-pb-plugin/userPermissionsPbPluginHelpers"
)

func elevateFirstUserToApprovedSuperadmin(app pbCore.App, record *pbCore.Record) error {
	userRecordsCount, err := app.CountRecords(pocketbaseGoHelpers.UsersCollectionName)
	if err != nil {
		return fmt.Errorf("error counting user records in elevateFirstUserToApprovedSuperadmin: %w", err)
	}

	if userRecordsCount != 1 {
		return nil
	}

	globalUserPermissionsCollection, err := app.FindCollectionByNameOrId(userPermissionsPbPluginHelpers.GlobalUserPermissionsCollectionName)
	if err != nil {
		return fmt.Errorf("error finding globalUserPermissions collection in elevateFirstUserToApprovedSuperadmin: %w", err)
	}

	newRecord := pbCore.NewRecord(globalUserPermissionsCollection)
	newRecord.Set("id", record.Id)
	newRecord.Set("userId", record.Id)
	newRecord.Set("role", "superadmin")
	newRecord.Set("status", "approved")

	err = app.Save(newRecord)
	if err != nil {
		return fmt.Errorf("error saving globalUserPermissions record in elevateFirstUserToApprovedSuperadmin: %w", err)
	}

	return nil
}