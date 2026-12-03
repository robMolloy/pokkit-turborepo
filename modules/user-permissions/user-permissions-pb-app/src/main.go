// Reference PocketBase binary for the user-permissions module.
// Registers user-permissions-pb-plugin migrations and add-default-superuser for monorepo dev and integration tests.
package main

import (
	"log"

	"ganigeorgiev.com/pocketbase/pocketbase"
	"ganigeorgiev.com/pocketbase/pocketbase/plugins/migratecmd"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/osutils"

	addDefaultSuperuserPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/add-default-superuser/add-default-superuser-pb-plugin"
	userPermissionsPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/user-permissions/user-permissions-pb-plugin"
)

func main() {
	app := pocketbase.New()

	addDefaultSuperuserPbPlugin.BindMigration()
	userPermissionsPbPlugin.BindMigrations()

	migratecmd.MustRegister(app, app.RootCmd, migratecmd.Config{
		Automigrate: osutils.IsProbablyGoRun(),
	})

	if err := app.Start(); err != nil {
		log.Fatal(err)
	}
}
