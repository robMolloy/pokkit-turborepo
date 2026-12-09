package pbConfigRuntimeSecretsPbPlugin

import (
	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	pbMigrations "ganigeorgiev.com/pocketbase/pocketbase/migrations"

	"github.com/robMolloy/pokkit-turborepo/modules/pb-config-runtime-secrets/pb-config-runtime-secrets-pb-plugin/pbConfigRuntimeSecretsPbPluginHooks"
	"github.com/robMolloy/pokkit-turborepo/modules/pb-config-runtime-secrets/pb-config-runtime-secrets-pb-plugin/pbConfigRuntimeSecretsPbPluginMigrations"
)

// BindWriteSecrets registers serve-time sync with pb_config/secrets.json and hooks that
// write the file after pb_config_runtime_secrets record changes.
func BindWriteSecrets(app pbCore.App) {
	pbConfigRuntimeSecretsPbPluginHooks.BindWriteSecrets(app)
}

func RegisterCreateCollectionMigrations() {
	pbConfigRuntimeSecretsPbPluginMigrations.RegisterCreatePbConfigRuntimeSecretsCollectionMigration()
}

var email = "admin@admin.com"
var pass = email

func BindMigration() {
	pbMigrations.Register(func(app pbCore.App) error {
		col, err := app.FindCollectionByNameOrId(pbCore.CollectionNameSuperusers)
		if err != nil {
			return err
		}
		rec := pbCore.NewRecord(col)
		rec.Set("email", email)
		rec.Set("password", pass)
		return app.Save(rec)
	}, func(app pbCore.App) error {
		collection, err := app.FindCollectionByNameOrId(pbCore.CollectionNameSuperusers)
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