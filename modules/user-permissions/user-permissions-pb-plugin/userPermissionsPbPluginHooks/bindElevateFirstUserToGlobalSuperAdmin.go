package userPermissionsPbPluginHooks

import (
	"log"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"

	pocketbaseGoHelpers "github.com/robMolloy/pokkit-turborepo/modules/pocketbase-helpers/pocketbase-helpers-go"
)

func BindElevateFirstUserToGlobalSuperAdmin(app pbCore.App) {
	app.OnRecordAfterCreateSuccess(pocketbaseGoHelpers.UsersCollectionName).BindFunc(func(e *pbCore.RecordEvent) error {
		err := elevateFirstUserToGlobalSuperAdmin(e.App, e.Record)
		if err != nil {
			log.Fatalf("error elevating first user to global superadmin in BindElevateFirstUserToGlobalSuperAdmin: %v", err)
		}

		return e.Next()
	})
}