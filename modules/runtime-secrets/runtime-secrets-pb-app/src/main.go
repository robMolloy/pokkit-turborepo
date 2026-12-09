// main.go
package main

import (
	"log"

	"ganigeorgiev.com/pocketbase/pocketbase"
	runtimeSecretsPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/runtime-secrets/runtime-secrets-pb-plugin"

	"ganigeorgiev.com/pocketbase/pocketbase/plugins/migratecmd"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/osutils"
)

func main() {
	app := pocketbase.New()

	runtimeSecretsPbPlugin.BindMigration()
	runtimeSecretsPbPlugin.RegisterCreateCollectionMigrations()
	runtimeSecretsPbPlugin.BindWriteSecrets(app)

	migratecmd.MustRegister(app, app.RootCmd, migratecmd.Config{
		Automigrate: osutils.IsProbablyGoRun(),
	})

	if err := app.Start(); err != nil {
		log.Fatal(err)
	}
}
