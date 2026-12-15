package sportMonksPbPlugin

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksFixturesBySeasonIdRequestsHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksFixturesBySeasonIdResponsesHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksFixturesHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksLeaguesHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksLeaguesRequestsHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksLeaguesResponsesHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksSeasonsHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksSeasonsRequestsHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksSeasonsResponsesHelpers"
)

func Bind(app pbCore.App, getSportMonksApiToken func() (string, error)) {
	SportMonksLeaguesHelpers.RegisterSportMonksLeaguesCollectionMigration()
	SportMonksFixturesHelpers.RegisterSportMonksFixturesCollectionMigration()
	SportMonksSeasonsHelpers.RegisterSportMonksSeasonsCollectionMigration()
	SportMonksLeaguesRequestsHelpers.RegisterSportMonksLeaguesRequestsCollectionMigration()
	SportMonksFixturesBySeasonIdRequestsHelpers.RegisterSportMonksFixturesBySeasonIdRequestsCollectionMigration()
	SportMonksSeasonsRequestsHelpers.RegisterSportMonksSeasonsRequestsCollectionMigration()
	SportMonksLeaguesResponsesHelpers.RegisterSportMonksLeaguesResponsesCollectionMigration()
	SportMonksFixturesBySeasonIdResponsesHelpers.RegisterSportMonksFixturesBySeasonIdResponsesCollectionMigration()
	SportMonksSeasonsResponsesHelpers.RegisterSportMonksSeasonsResponsesCollectionMigration()

	app.OnRecordAfterCreateSuccess(SportMonksLeaguesRequestsHelpers.SportMonksLeaguesRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnLeaguesRequestsRecordAfterCreateSuccess: %w", err)
		}

		leaguesResponsesCollection, err := app.FindCollectionByNameOrId(SportMonksLeaguesResponsesHelpers.SportMonksLeaguesResponsesCollectionId)
		if err != nil {
			return fmt.Errorf("findCollectionByNameOrId error in OnLeaguesRequestsRecordAfterCreateSuccess: %w", err)
		}

		leaguesResponseRecord := pbCore.NewRecord(leaguesResponsesCollection)
		leaguesResponseRecord.Set("status", "pending")
		leaguesResponseRecord.Set("requestRelationId", e.Record.Id)
		err = app.Save(leaguesResponseRecord)
		if err != nil {
			return fmt.Errorf("save error in OnLeaguesRequestsRecordAfterCreateSuccess: %w", err)
		}

		leagues, err := SportMonksApi.FetchLeaguesInSubscription(apiToken)
		if err != nil {
			leaguesResponseRecord.Set("raw_data", err.Error())
			leaguesResponseRecord.Set("status", "error")
		} else {
			leaguesResponseRecord.Set("raw_data", leagues)
			leaguesResponseRecord.Set("status", "success")
		}

		app.Save(leaguesResponseRecord)

		return e.Next()
	})

	app.OnRecordAfterCreateSuccess(SportMonksSeasonsRequestsHelpers.SportMonksSeasonsRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnSeasonsRequestsRecordAfterCreateSuccess: %w", err)
		}

		seasonsResponsesCollection, err := app.FindCollectionByNameOrId(SportMonksSeasonsResponsesHelpers.SportMonksSeasonsResponsesCollectionId)
		if err != nil {
			return fmt.Errorf("findCollectionByNameOrId error in OnSeasonsRequestsRecordAfterCreateSuccess: %w", err)
		}

		seasonsResponseRecord := pbCore.NewRecord(seasonsResponsesCollection)
		seasonsResponseRecord.Set("status", "pending")
		seasonsResponseRecord.Set("requestRelationId", e.Record.Id)
		err = app.Save(seasonsResponseRecord)
		if err != nil {
			return fmt.Errorf("save error in OnSeasonsRequestsRecordAfterCreateSuccess: %w", err)
		}

		seasons, err := SportMonksApi.FetchSeasonsInSubscription(apiToken)
		if err != nil {
			seasonsResponseRecord.Set("status", "error")
			seasonsResponseRecord.Set("raw_data", err.Error())
		} else {
			seasonsResponseRecord.Set("status", "success")
			seasonsResponseRecord.Set("raw_data", seasons)
		}

		err = app.Save(seasonsResponseRecord)
		if err != nil {
			return fmt.Errorf("save error in OnSeasonsRequestsRecordAfterCreateSuccess: %w", err)
		}

		return e.Next()
	})

	app.OnRecordAfterCreateSuccess(SportMonksFixturesBySeasonIdRequestsHelpers.SportMonksFixturesBySeasonIdRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		fmt.Println("OnFixturesBySeasonIdRequestsRecordAfterCreateSuccess")
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnFixturesBySeasonIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		fixturesResponsesCollection, err := app.FindCollectionByNameOrId(SportMonksFixturesBySeasonIdResponsesHelpers.SportMonksFixturesBySeasonIdResponsesCollectionId)
		if err != nil {
			return fmt.Errorf("findCollectionByNameOrId error in OnFixturesBySeasonIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		fixturesResponseRecord := pbCore.NewRecord(fixturesResponsesCollection)
		fixturesResponseRecord.Set("status", "pending")
		fixturesResponseRecord.Set("requestRelationId", e.Record.Id)
		err = app.Save(fixturesResponseRecord)
		if err != nil {
			return fmt.Errorf("save error in OnFixturesBySeasonIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		fixtures, err := SportMonksApi.FetchFixturesBySeasonId(apiToken, e.Record.GetString("sportmonks_seasonId"))
		if err != nil {
			fixturesResponseRecord.Set("status", "error")
			fixturesResponseRecord.Set("raw_data", err.Error())
		} else {
			fixturesResponseRecord.Set("status", "success")
			fixturesResponseRecord.Set("raw_data", fixtures)
		}
		err = app.Save(fixturesResponseRecord)
		if err != nil {
			return fmt.Errorf("save error in OnFixturesBySeasonIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		return e.Next()
	})

	// app.OnRecordAfterUpdateSuccess(SportMonksLeaguesResponsesHelpers.SportMonksLeaguesResponsesCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
	// 	status := e.Record.GetString("status")
	// 	if status != "success" {
	// 		return e.Next()
	// 	}
	// 	rawData := e.Record.GetString("raw_data")
	// 	leagues, err := SportMonksApi.ConvertJsonToLeaguesResponse(rawData)
	// 	if err != nil {
	// 		return fmt.Errorf("convertJsonToLeaguesResponse error in OnLeaguesRequestsRecordAfterCreateSuccess: %w", err)
	// 	}

	// 	leaguesCollection, err := app.FindCollectionByNameOrId(SportMonksLeaguesHelpers.SportMonksLeaguesCollectionId)
	// 	if err != nil {
	// 		return fmt.Errorf("findCollectionByNameOrId error in OnLeaguesRequestsRecordAfterCreateSuccess: %w", err)
	// 	}

	// 	for _, league := range leagues.Data {
	// 		leagueRecord := pbCore.NewRecord(leaguesCollection)
	// 		leagueRecord.Set("leagueId", league.ID)
	// 		leagueRecord.Set("leagueName", league.Name)
	// 		leagueRecord.Set("leagueImageUrl", league.ImagePath)
	// 		app.Save(leagueRecord)
	// 	}

	// 	return e.Next()
	// })

}
