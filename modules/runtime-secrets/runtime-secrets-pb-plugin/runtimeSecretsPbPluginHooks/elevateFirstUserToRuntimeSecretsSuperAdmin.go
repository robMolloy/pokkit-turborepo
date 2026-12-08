package runtimeSecretsPbPluginHooks

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"

	pocketbaseGoHelpers "github.com/robMolloy/pokkit-turborepo/modules/pocketbase-helpers/pocketbase-helpers-go"
	"github.com/robMolloy/pokkit-turborepo/modules/runtime-secrets/runtime-secrets-pb-plugin/runtimeSecretsPbPluginHelpers"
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
	runtimeSecretRecordProxy, err := runtimeSecretsPbPluginHelpers.CreateRuntimeSecretRecordProxy(app)
	if err != nil {
		return fmt.Errorf("runtimeSecretsPbPluginHelpers.CreateRuntimeSecretRecordProxy: %w", err)
	}

	userId := record.Id()
	runtimeSecretRecordProxy.Set("id", userId)
	runtimeSecretRecordProxy.SetUserId(userId)
	runtimeSecretRecordProxy.SetRole("superadmin")
	runtimeSecretRecordProxy.SetStatus("approved")

	err = app.Save(runtimeSecretRecordProxy)
	if err != nil {
		return fmt.Errorf("error saving runtimeSecrets record in elevateFirstUserToGlobalSuperAdmin: %w", err)
	}

	return nil
}
