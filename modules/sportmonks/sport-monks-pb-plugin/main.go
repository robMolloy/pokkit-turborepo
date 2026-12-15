package sportMonksPbPlugin

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
	SportMonksFixturesBySeasonIdRequestsHelpers "github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksFixturesByLeagueIdRequestsHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksFixturesHelpers"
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
	SportMonksFixturesBySeasonIdRequestsHelpers.RegisterSportMonksFixturesBySeasonIdRequestsCollectionMigration()
	SportMonksSeasonsRequestsHelpers.RegisterSportMonksSeasonsRequestsCollectionMigration()

	app.OnRecordAfterCreateSuccess(SportMonksLeaguesRequestsHelpers.SportMonksLeaguesRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnLeaguesRequestsRecordAfterCreateSuccess: %w", err)
		}

		leagues, err := SportMonksApi.FetchLeaguesInSubscription(apiToken)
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

		seasons, err := SportMonksApi.FetchSeasonsInSubscription(apiToken)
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

	app.OnRecordAfterCreateSuccess(SportMonksFixturesBySeasonIdRequestsHelpers.SportMonksFixturesBySeasonIdRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		fmt.Println("OnFixturesBySeasonIdRequestsRecordAfterCreateSuccess")
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnFixturesBySeasonIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		fixtures, err := SportMonksApi.FetchFixturesBySeasonId(apiToken, e.Record.GetString("sportmonks_seasonId"))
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

	app.OnRecordAfterCreateSuccess(SportMonksLeaguesRequestsHelpers.SportMonksLeaguesRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		status := e.Record.GetString("status")
		if status != "success" {
			return e.Next()
		}
		rawData := e.Record.GetString("raw_data")
		leagues, err := SportMonksApi.ConvertJsonToLeaguesResponse(rawData)
		if err != nil {
			return fmt.Errorf("convertJsonToLeaguesResponse error in OnLeaguesRequestsRecordAfterCreateSuccess: %w", err)
		}

		leaguesCollection, err := app.FindCollectionByNameOrId(SportMonksLeaguesHelpers.SportMonksLeaguesCollectionId)
		if err != nil {
			return fmt.Errorf("findCollectionByNameOrId error in OnLeaguesRequestsRecordAfterCreateSuccess: %w", err)
		}

		for _, league := range leagues.Data {
			leagueRecord := pbCore.NewRecord(leaguesCollection)
			leagueRecord.Set("leagueId", league.ID)
			leagueRecord.Set("leagueName", league.Name)
			leagueRecord.Set("leagueImageUrl", league.ImagePath)
			app.Save(leagueRecord)
		}

		return e.Next()
	})

}
