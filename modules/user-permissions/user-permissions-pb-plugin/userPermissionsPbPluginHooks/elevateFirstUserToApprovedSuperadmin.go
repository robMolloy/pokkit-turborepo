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

	permissionRecord, err := userPermissionsPbPluginHelpers.CreateGlobalUserPermissionRecordProxy(app)
	if err != nil {
		return fmt.Errorf("CreateGlobalUserPermissionRecordProxy in elevateFirstUserToApprovedSuperadmin: %w", err)
	}

	permissionRecord.Set("id", record.Id)
	permissionRecord.SetUserId(record.Id)
	permissionRecord.SetRole("superadmin")
	permissionRecord.SetStatus("approved")

	err = app.Save(permissionRecord)
	if err != nil {
		return fmt.Errorf("error saving globalUserPermissions record in elevateFirstUserToApprovedSuperadmin: %w", err)
	}

	return nil
}