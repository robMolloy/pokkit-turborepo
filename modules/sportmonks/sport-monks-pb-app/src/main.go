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

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"ganigeorgiev.com/pocketbase/pocketbase/plugins/migratecmd"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/osutils"
)

func getSportMonksApiToken(app pbCore.App) (string, error) {
	secret, err := pbConfigRuntimeSecretsPbPluginHelpers.GetSecretByKey(app, "sportmonks_api_token")
	if err != nil {
		return "", fmt.Errorf("GetSecretByKey error in getSportMonksApiToken: %w", err)
	}
	return secret.GetString("value"), nil
}

func main() {
	app := pocketbase.New()

	addDefaultSuperuserPbPlugin.BindMigration()
	pbConfigRuntimeSecretsPbPlugin.Bind(app)

	sportMonksPbPlugin.Bind(app, func() (string, error) {
		return getSportMonksApiToken(app)
	})

	migratecmd.MustRegister(app, app.RootCmd, migratecmd.Config{
		Automigrate: osutils.IsProbablyGoRun(),
	})

	if err := app.Start(); err != nil {
		log.Fatal(err)
	}
}
