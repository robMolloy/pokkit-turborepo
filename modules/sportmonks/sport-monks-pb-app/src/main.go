// main.go
package main

import (
	"fmt"
	"log"

	"ganigeorgiev.com/pocketbase/pocketbase"
	addDefaultSuperuserPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/add-default-superuser/add-default-superuser-pb-plugin"
	pbConfigRuntimeSecretsPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/pb-config-runtime-secrets/pb-config-runtime-secrets-pb-plugin"
	"github.com/robMolloy/pokkit-turborepo/modules/pb-config-runtime-secrets/pb-config-runtime-secrets-pb-plugin/pbConfigRuntimeSecretsPbPluginHelpers"
	sportMonksPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin"
	userPermissionsGlobalPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/user-permissions-global/user-permissions-global-pb-plugin"
	userPermissionsOrganisationPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/user-permissions-organisation/user-permissions-organisation-pb-plugin"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"ganigeorgiev.com/pocketbase/pocketbase/plugins/migratecmd"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/osutils"
)

// getSportMonksApiToken is one way to supply the API token. This reference app reads
// sportmonks_api_token from pb-config-runtime-secrets; you can use env vars or any other source instead.
func getSportMonksApiToken(app pbCore.App) (string, error) {
	secret, err := pbConfigRuntimeSecretsPbPluginHelpers.GetSecretByKey(app, "sportmonks_api_token")
	if err != nil {
		return "", fmt.Errorf("GetSecretByKey error in getSportMonksApiToken: %w", err)
	}
	return secret.GetString("value"), nil
}

func main() {
	app := pocketbase.New()

	// Optional: seed a default PocketBase superuser migration (handy for local dev).
	addDefaultSuperuserPbPlugin.BindMigration()

	userPermissionsGlobalPbPlugin.RegisterCreateCollectionMigrations()
	userPermissionsOrganisationPbPlugin.RegisterCreateCollectionMigrations()
	userPermissionsGlobalPbPlugin.BindElevateFirstUserToGlobalSuperAdmin(app)

	// Optional: runtime secrets store; required here only because getSportMonksApiToken uses it.
	pbConfigRuntimeSecretsPbPlugin.Bind(app)

	// Required for Sport Monks: registers migrations and API fetch hooks.
	sportMonksPbPlugin.Bind(app, func() (string, error) {
		return getSportMonksApiToken(app)
	})

	// Optional: exposes `migrate` on the PocketBase CLI and auto-migrates during `go run`.
	migratecmd.MustRegister(app, app.RootCmd, migratecmd.Config{
		Automigrate: osutils.IsProbablyGoRun(),
	})

	if err := app.Start(); err != nil {
		log.Fatal(err)
	}
}