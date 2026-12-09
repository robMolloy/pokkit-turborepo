// main.go
package main

import (
	"log"

	"ganigeorgiev.com/pocketbase/pocketbase"
	pbConfigHelpersPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/pb-config-helpers/pb-config-helpers-pb-plugin"

	"ganigeorgiev.com/pocketbase/pocketbase/plugins/migratecmd"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/osutils"
)

func main() {
	app := pocketbase.New()

	// this plugin doesn't do anything
	pbConfigHelpersPbPlugin.Bind(app)

	migratecmd.MustRegister(app, app.RootCmd, migratecmd.Config{
		Automigrate: osutils.IsProbablyGoRun(),
	})

	if err := app.Start(); err != nil {
		log.Fatal(err)
	}
}
