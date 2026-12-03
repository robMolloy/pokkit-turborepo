package userPermissionsPbPluginHooks

import (
	"log"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

func BindElevateUserToSuperAdminOnCreateOrganisationRecord(app pbCore.App) {
	app.OnRecordAfterCreateSuccess(usersCollectionName).BindFunc(func(e *pbCore.RecordEvent) error {
		err := elevateFirstUserToApprovedSuperadmin(e.App, e.Record)
		if err != nil {
			log.Fatalf("error elevating first user to superadmin in BindElevateUserToSuperAdminOnCreateOrganisationRecord: %v", err)
		}

		return e.Next()
	})
}