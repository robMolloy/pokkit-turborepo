// main.go
package main

import (
	"log"

	"ganigeorgiev.com/pocketbase/pocketbase"
	writeConfigPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/write-config/write-config-pb-plugin"

	"ganigeorgiev.com/pocketbase/pocketbase/plugins/migratecmd"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/osutils"
)

func main() {
	app := pocketbase.New()

	writeConfigPbPlugin.BindWriteCollections(app)

	// do not include in docs
	migratecmd.MustRegister(app, app.RootCmd, migratecmd.Config{
		Automigrate: osutils.IsProbablyGoRun(),
	})

	if err := app.Start(); err != nil {
		log.Fatal(err)
	}
}
