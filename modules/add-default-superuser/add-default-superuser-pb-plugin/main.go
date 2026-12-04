package addDefaultSuperuserPbPlugin

import (
	pocketbaseGoHelpers "github.com/robMolloy/pokkit-turborepo/modules/pocketbase-helpers/pocketbase-helpers-go"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	pbMigrations "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

var email = "admin@admin.com"
var pass = email

func BindMigration() {
	pbMigrations.Register(func(app pbCore.App) error {
		superuserRecord, err := pocketbaseGoHelpers.CreateSuperusersRecordProxy(app)
		if err != nil {
			return err
		}
		superuserRecord.Set("email", email)
		superuserRecord.Set("password", pass)
		return app.Save(superuserRecord)
	}, func(app pbCore.App) error {
		collection, err := app.FindCollectionByNameOrId(pocketbaseGoHelpers.SuperusersCollectionName)
		if err != nil {
			return err
		}
		record, err := app.FindFirstRecordByData(collection, "email", email)
		if err != nil {
			return err
		}
		return app.Delete(record)
	})
}
