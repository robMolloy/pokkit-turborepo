// main.go
package main

import (
	"log"

	"ganigeorgiev.com/pocketbase/pocketbase"
	pbConfigRuntimeSecretsPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/pb-config-runtime-secrets/pb-config-runtime-secrets-pb-plugin"

	"ganigeorgiev.com/pocketbase/pocketbase/plugins/migratecmd"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/osutils"
)

func main() {
	app := pocketbase.New()

	pbConfigRuntimeSecretsPbPlugin.BindMigration()
	pbConfigRuntimeSecretsPbPlugin.RegisterCreateCollectionMigrations()
	pbConfigRuntimeSecretsPbPlugin.BindWriteSecrets(app)

	migratecmd.MustRegister(app, app.RootCmd, migratecmd.Config{
		Automigrate: osutils.IsProbablyGoRun(),
	})

	if err := app.Start(); err != nil {
		log.Fatal(err)
	}
}
