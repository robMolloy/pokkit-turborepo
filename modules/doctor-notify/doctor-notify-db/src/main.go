package main

import (
	"log"

	"ganigeorgiev.com/pocketbase/pocketbase"

	"ganigeorgiev.com/pocketbase/pocketbase/plugins/migratecmd"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/osutils"

	// enable once you have at least one migration
	addDefaultSuperuserPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/add-default-superuser/add-default-superuser-pb-plugin"
	_ "github.com/robMolloy/pokkit-turborepo/modules/doctor-notify/doctor-notify-db/src/migrations"
)

func main() {
	app := pocketbase.New()

	addDefaultSuperuserPbPlugin.BindMigration()

	migratecmd.MustRegister(app, app.RootCmd, migratecmd.Config{
		Automigrate: osutils.IsProbablyGoRun(),
	})

	if err := app.Start(); err != nil {
		log.Fatal(err)
	}
}
