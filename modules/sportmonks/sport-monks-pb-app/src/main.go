// main.go
package main

import (
	"log"

	"ganigeorgiev.com/pocketbase/pocketbase"
	sportMonksPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin"

	"ganigeorgiev.com/pocketbase/pocketbase/plugins/migratecmd"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/osutils"
)

func main() {
	app := pocketbase.New()

	// this plugin doesn't do anything
	sportMonksPbPlugin.Bind()

	migratecmd.MustRegister(app, app.RootCmd, migratecmd.Config{
		Automigrate: osutils.IsProbablyGoRun(),
	})

	if err := app.Start(); err != nil {
		log.Fatal(err)
	}
}
