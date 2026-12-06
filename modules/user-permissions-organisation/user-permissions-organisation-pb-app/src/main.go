// main.go
package main

import (
	"log"

	"ganigeorgiev.com/pocketbase/pocketbase"
	"ganigeorgiev.com/pocketbase/pocketbase/plugins/migratecmd"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/osutils"

	userPermissionsPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/user-permissions-organisation/user-permissions-organisation-pb-plugin"
)

func main() {
	app := pocketbase.New()

	userPermissionsPbPlugin.RegisterCreateCollectionMigrations()
	userPermissionsPbPlugin.BindElevateFirstUserToGlobalSuperAdmin(app)

	// not required - added to enable migration rollback for testing
	migratecmd.MustRegister(app, app.RootCmd, migratecmd.Config{
		Automigrate: osutils.IsProbablyGoRun(),
	})

	if err := app.Start(); err != nil {
		log.Fatal(err)
	}
}
