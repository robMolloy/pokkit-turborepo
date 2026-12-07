// main.go
package main

import (
	"log"

	"ganigeorgiev.com/pocketbase/pocketbase"
	"ganigeorgiev.com/pocketbase/pocketbase/plugins/migratecmd"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/osutils"

	addDefaultSuperuserPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/add-default-superuser/add-default-superuser-pb-plugin"
	userPermissionsPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/user-permissions-global/user-permissions-global-pb-plugin"
)

func main() {
	app := pocketbase.New()

	// don't include in docs
	addDefaultSuperuserPbPlugin.BindMigration()
	userPermissionsPbPlugin.RegisterCreateCollectionMigrations()
	userPermissionsPbPlugin.BindElevateFirstUserToGlobalSuperAdmin(app)

	// don't include in docs — not required; added to enable migration rollback for testing
	migratecmd.MustRegister(app, app.RootCmd, migratecmd.Config{
		Automigrate: osutils.IsProbablyGoRun(),
	})

	if err := app.Start(); err != nil {
		log.Fatal(err)
	}
}
