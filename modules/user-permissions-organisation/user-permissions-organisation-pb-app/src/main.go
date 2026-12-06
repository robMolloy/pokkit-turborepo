// main.go
package main

import (
	"log"

	"ganigeorgiev.com/pocketbase/pocketbase"
	"ganigeorgiev.com/pocketbase/pocketbase/plugins/migratecmd"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/osutils"

	userPermissionsGlobalPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/user-permissions-global/user-permissions-global-pb-plugin"
	userPermissionsOrganisationPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/user-permissions-organisation/user-permissions-organisation-pb-plugin"
)

func main() {
	app := pocketbase.New()

	userPermissionsGlobalPbPlugin.RegisterCreateCollectionMigrations()
	userPermissionsOrganisationPbPlugin.RegisterCreateCollectionMigrations()
	userPermissionsOrganisationPbPlugin.BindElevateFirstUserToGlobalSuperAdmin(app)

	// not required - added to enable migration rollback for testing
	migratecmd.MustRegister(app, app.RootCmd, migratecmd.Config{
		Automigrate: osutils.IsProbablyGoRun(),
	})

	if err := app.Start(); err != nil {
		log.Fatal(err)
	}
}
