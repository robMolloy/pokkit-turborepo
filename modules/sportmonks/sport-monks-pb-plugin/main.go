package sportMonksPbPlugin

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	pbConfigRuntimeSecretsPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/pb-config-runtime-secrets/pb-config-runtime-secrets-pb-plugin"
	"github.com/robMolloy/pokkit-turborepo/modules/pb-config-runtime-secrets/pb-config-runtime-secrets-pb-plugin/pbConfigRuntimeSecretsPbPluginHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksRequestsHelpers"
)

func Bind(app pbCore.App) {
	pbConfigRuntimeSecretsPbPlugin.Bind(app)
	SportMonksRequestsHelpers.RegisterSportMonksRequestsCollection()

	app.OnRecordCreate(SportMonksRequestsHelpers.SportMonksRequestsCollectionName).BindFunc(func(e *pbCore.RecordEvent) error {
		secret, err := pbConfigRuntimeSecretsPbPluginHelpers.GetSecretByKey(app, "sportmonks_api_token")
		if err != nil {
			return fmt.Errorf("GetSecretByKey error in onRecordCreate: %w", err)
		}

		fixtures, err := SportMonksRequestsHelpers.FetchFixtures(app, secret.GetString("value"))
		if err != nil {
			return fmt.Errorf("request fixtures: %w", err)
		}

		e.Record.Set("response", fixtures)

		return e.Next()

	})
}
