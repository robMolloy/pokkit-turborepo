// main.go
package main

import (
	"log"

	"ganigeorgiev.com/pocketbase/pocketbase"
	cleanExamplePbPlugin "github.com/robMolloy/pokkit-turborepo/modules/_clean-example/clean-example-pb-plugin"
	addDefaultSuperuserPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/add-default-superuser/add-default-superuser-pb-plugin"

	"ganigeorgiev.com/pocketbase/pocketbase/plugins/migratecmd"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/osutils"
)

func main() {
	app := pocketbase.New()

	// do not include in docs - enabled to make dev easier
	addDefaultSuperuserPbPlugin.BindMigration()

	// this plugin doesn't do anything
	cleanExamplePbPlugin.Bind()

	// do not include in docs - enabled to allow dev to access db migrations
	migratecmd.MustRegister(app, app.RootCmd, migratecmd.Config{
		Automigrate: osutils.IsProbablyGoRun(),
	})

	if err := app.Start(); err != nil {
		log.Fatal(err)
	}
}
