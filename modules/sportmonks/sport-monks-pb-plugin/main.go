package sportMonksPbPlugin

import (
	"fmt"
	"net/http"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksLeaguesHelpers"
)

func Bind(app pbCore.App, getSportMonksApiToken func() (string, error)) {
	SportMonksLeaguesHelpers.RegisterSportMonksLeaguesCollectionMigration()

	app.OnServe().BindFunc(func(se *core.ServeEvent) error {
		se.Router.POST("/api/sportmonks/populate-leagues-collection", func(e *core.RequestEvent) error {
			apiToken, err := getSportMonksApiToken()
			if err != nil {
				return fmt.Errorf("getSportMonksApiToken error in onRecordCreate: %w", err)
			}
			err = SportMonksLeaguesHelpers.PopulateLeaguesCollection(app, apiToken)
			if err != nil {
				return fmt.Errorf("PopulateLeaguesCollection error in onServe: %w", err)
			}

			return e.JSON(http.StatusOK, map[string]bool{"success": true})
		})

		return se.Next()
	})
}
