// main.go
package main

import (
	"log"

	"ganigeorgiev.com/pocketbase/pocketbase"
	pbConfigWriteCollectionsPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/pb-config-write-collections/pb-config-write-collections-pb-plugin"

	"ganigeorgiev.com/pocketbase/pocketbase/plugins/migratecmd"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/osutils"
)

func main() {
	app := pocketbase.New()

	pbConfigWriteCollectionsPbPlugin.BindWriteCollections(app)

	// do not include in docs
	migratecmd.MustRegister(app, app.RootCmd, migratecmd.Config{
		Automigrate: osutils.IsProbablyGoRun(),
	})

	if err := app.Start(); err != nil {
		log.Fatal(err)
	}
}
