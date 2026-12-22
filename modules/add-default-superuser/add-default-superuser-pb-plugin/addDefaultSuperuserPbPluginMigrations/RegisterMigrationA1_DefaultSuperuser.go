package addDefaultSuperuserPbPluginMigrations

import (
	"fmt"

	pocketbaseGoHelpers "github.com/robMolloy/pokkit-turborepo/modules/pocketbase-helpers/pocketbase-helpers-go"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

var DefaultSuperuserEmail = "admin@admin.com"
var DefaultSuperuserPassword = DefaultSuperuserEmail

func CreateDefaultSuperuser(app core.App) error {
	recordProxy, err := pocketbaseGoHelpers.CreateSuperuserRecordProxy(app)
	if err != nil {
		return fmt.Errorf("pocketbaseGoHelpers.CreateSuperuserRecordProxy: %w", err)
	}

	recordProxy.Set("email", DefaultSuperuserEmail)
	recordProxy.Set("password", DefaultSuperuserPassword)
	return app.Save(recordProxy)
}

func DeleteDefaultSuperuser(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(pocketbaseGoHelpers.SuperusersCollectionName)
	if err != nil {
		return err
	}
	record, err := app.FindFirstRecordByData(collection, "email", DefaultSuperuserEmail)
	if err != nil {
		return err
	}
	return app.Delete(record)
}

func RegisterMigrationA1_DefaultSuperuser() {
	m.Register(CreateDefaultSuperuser, DeleteDefaultSuperuser)
}