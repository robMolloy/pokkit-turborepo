package sportMonksPbPlugin

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	pbConfigRuntimeSecretsPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/pb-config-runtime-secrets/pb-config-runtime-secrets-pb-plugin"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksRequestsHelpers"
)

func Bind(app pbCore.App, getSportMonksApiToken func() (string, error)) {
	pbConfigRuntimeSecretsPbPlugin.Bind(app)
	SportMonksRequestsHelpers.RegisterSportMonksRequestsCollection()

	app.OnRecordCreate(SportMonksRequestsHelpers.SportMonksRequestsCollectionName).BindFunc(func(e *pbCore.RecordEvent) error {
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("GetSecretByKey error in onRecordCreate: %w", err)
		}

		fixtures, err := SportMonksApi.FetchFixturesBySeasonId(apiToken, 25583)
		if err != nil {
			return fmt.Errorf("request fixtures by season: %w", err)
		}

		e.Record.Set("response", fixtures)

		return e.Next()

	})
}
