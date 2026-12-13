package sportMonksPbPlugin

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksFixturesHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksFixturesRequestsHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksLeaguesHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksLeaguesRequestsHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksSeasonsHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksSeasonsRequestsHelpers"
)

func Bind(app pbCore.App, getSportMonksApiToken func() (string, error)) {
	SportMonksLeaguesHelpers.RegisterSportMonksLeaguesCollectionMigration()
	SportMonksFixturesHelpers.RegisterSportMonksFixturesCollectionMigration()
	SportMonksSeasonsHelpers.RegisterSportMonksSeasonsCollectionMigration()
	SportMonksLeaguesRequestsHelpers.RegisterSportMonksLeaguesRequestsCollectionMigration()
	SportMonksFixturesRequestsHelpers.RegisterSportMonksFixturesRequestsCollectionMigration()
	SportMonksSeasonsRequestsHelpers.RegisterSportMonksSeasonsRequestsCollectionMigration()

	app.OnRecordAfterCreateSuccess(SportMonksLeaguesRequestsHelpers.SportMonksLeaguesRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnLeaguesRequestsRecordAfterCreateSuccess: %w", err)
		}

		leagues, err := SportMonksApi.FetchLeaguesInSubscription(apiToken)
		fmt.Println(leagues)
		if err != nil {
			e.Record.Set("raw_data", err.Error())
			e.Record.Set("status", "error")
		} else {
			e.Record.Set("raw_data", leagues)
			e.Record.Set("status", "success")
		}

		app.Save(e.Record)

		return e.Next()
	})

	app.OnRecordAfterCreateSuccess(SportMonksSeasonsRequestsHelpers.SportMonksSeasonsRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnSeasonsRequestsRecordAfterCreateSuccess: %w", err)
		}

		seasons, err := SportMonksApi.FetchSeasonsByLeagueId(apiToken, 8)
		if err != nil {
			e.Record.Set("raw_data", err.Error())
			e.Record.Set("status", "error")
		} else {
			e.Record.Set("raw_data", seasons)
			e.Record.Set("status", "success")
		}

		app.Save(e.Record)
		return e.Next()
	})

	app.OnRecordAfterCreateSuccess(SportMonksFixturesRequestsHelpers.SportMonksFixturesRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnFixturesRequestsRecordAfterCreateSuccess: %w", err)
		}

		fixtures, err := SportMonksApi.FetchFixtures(apiToken)
		if err != nil {
			e.Record.Set("raw_data", err.Error())
			e.Record.Set("status", "error")
		} else {
			e.Record.Set("raw_data", fixtures)
			e.Record.Set("status", "success")
		}

		app.Save(e.Record)
		return e.Next()
	})

	// app.OnServe().BindFunc(func(se *pbCore.ServeEvent) error {
	// 	se.Router.POST("/api/sportmonks/populate-leagues-collection", func(e *pbCore.RequestEvent) error {
	// 		apiToken, err := getSportMonksApiToken()
	// 		if err != nil {
	// 			return fmt.Errorf("getSportMonksApiToken error in POST /api/sportmonks/populate-leagues-collection: %w", err)
	// 		}
	// 		err = SportMonksLeaguesHelpers.PopulateLeaguesCollection(app, apiToken)
	// 		if err != nil {
	// 			return fmt.Errorf("PopulateLeaguesCollection error in POST /api/sportmonks/populate-leagues-collection: %w", err)
	// 		}

	// 		return e.JSON(http.StatusOK, map[string]bool{"success": true})
	// 	})

	// 	se.Router.POST("/api/sportmonks/populate-fixtures-collection", func(e *pbCore.RequestEvent) error {
	// 		apiToken, err := getSportMonksApiToken()
	// 		if err != nil {
	// 			return fmt.Errorf("getSportMonksApiToken error in POST /api/sportmonks/populate-fixtures-collection: %w", err)
	// 		}
	// 		err = SportMonksFixturesHelpers.PopulateFixturesCollection(app, apiToken)
	// 		if err != nil {
	// 			return fmt.Errorf("PopulateFixturesCollection error in POST /api/sportmonks/populate-fixtures-collection: %w", err)
	// 		}

	// 		return e.JSON(http.StatusOK, map[string]bool{"success": true})
	// 	})

	// 	return se.Next()
	// })
}
