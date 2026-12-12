// main.go
package main

import (
	"log"

	"ganigeorgiev.com/pocketbase/pocketbase"
	addDefaultSuperuserPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/add-default-superuser/add-default-superuser-pb-plugin"
	pbConfigRuntimeSecretsPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/pb-config-runtime-secrets/pb-config-runtime-secrets-pb-plugin"
	sportMonksPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin"

	"ganigeorgiev.com/pocketbase/pocketbase/plugins/migratecmd"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/osutils"
)

func main() {
	app := pocketbase.New()

	addDefaultSuperuserPbPlugin.BindMigration()
	pbConfigRuntimeSecretsPbPlugin.Bind(app)

	sportMonksPbPlugin.Bind(app)

	migratecmd.MustRegister(app, app.RootCmd, migratecmd.Config{
		Automigrate: osutils.IsProbablyGoRun(),
	})

	if err := app.Start(); err != nil {
		log.Fatal(err)
	}
}
