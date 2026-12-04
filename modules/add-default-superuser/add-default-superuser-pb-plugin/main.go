package addDefaultSuperuserPbPlugin

import (
	"fmt"

	pocketbaseGoHelpers "github.com/robMolloy/pokkit-turborepo/modules/pocketbase-helpers/pocketbase-helpers-go"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	pbMigrations "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

var DefaultSuperuserEmail = "admin@admin.com"
var DefaultSuperuserPassword = DefaultSuperuserEmail

func BindMigration() {
	pbMigrations.Register(func(app pbCore.App) error {
		recordProxy, err := pocketbaseGoHelpers.CreateSuperuserRecordProxy(app)
		if err != nil {
			return fmt.Errorf("pocketbaseGoHelpers.CreateSuperuserRecordProxy: %w", err)
		}

		recordProxy.Set("email", DefaultSuperuserEmail)
		recordProxy.Set("password", DefaultSuperuserPassword)
		return app.Save(recordProxy)
	}, func(app pbCore.App) error {
		collection, err := app.FindCollectionByNameOrId(pocketbaseGoHelpers.SuperusersCollectionName)
		if err != nil {
			return err
		}
		record, err := app.FindFirstRecordByData(collection, "email", DefaultSuperuserEmail)
		if err != nil {
			return err
		}
		return app.Delete(record)
	})
}
