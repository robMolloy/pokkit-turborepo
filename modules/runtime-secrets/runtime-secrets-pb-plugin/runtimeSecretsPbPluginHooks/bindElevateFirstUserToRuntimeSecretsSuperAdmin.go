package runtimeSecretsPbPluginHooks

import (
	"log"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"

	pocketbaseGoHelpers "github.com/robMolloy/pokkit-turborepo/modules/pocketbase-helpers/pocketbase-helpers-go"
)

func BindElevateFirstUserToRuntimeSecretsSuperAdminOnCreateUserHook(app pbCore.App) {
	app.OnRecordAfterCreateSuccess(pocketbaseGoHelpers.UsersCollectionName).BindFunc(func(e *pbCore.RecordEvent) error {
		userRecordProxy := pocketbaseGoHelpers.ConvertUnproxiedRecordToUserRecordProxy(e.Record)

		oldestUser, err := getOldestUser(e.App)
		if err != nil {
			log.Fatalf("error getting oldest user in BindElevateFirstUserToRuntimeSecretsSuperAdminOnCreateUserHook: %v", err)
		}

		if oldestUser.Id() == userRecordProxy.Id() {
			err = elevateUserToGlobalSuperAdmin(e.App, userRecordProxy)
			if err != nil {
				log.Fatalf("error elevating user to global superadmin in BindElevateFirstUserToRuntimeSecretsSuperAdminOnCreateUserHook: %v", err)
			}
		}

		return e.Next()
	})
}
