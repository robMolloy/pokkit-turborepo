package sportMonksPbPlugin

import (
	"fmt"
	"strconv"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksFixturesHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksLeaguesHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksMatchDetailsHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksSeasonsHelpers"
)

func Bind(app pbCore.App, getSportMonksApiToken func() (string, error)) {
	SportMonksLeaguesHelpers.RegisterSportMonksLeaguesCollectionMigration()
	SportMonksLeaguesHelpers.RegisterSportMonksLeaguesRequestsCollectionMigration()
	SportMonksLeaguesHelpers.RegisterSportMonksLeaguesResponsesCollectionMigration()

	SportMonksFixturesHelpers.RegisterSportMonksFixturesCollectionMigration()
	SportMonksFixturesHelpers.RegisterSportMonksFixturesBySeasonIdRequestsCollectionMigration()
	SportMonksFixturesHelpers.RegisterSportMonksFixturesBySeasonIdResponsesCollectionMigration()

	SportMonksSeasonsHelpers.RegisterSportMonksSeasonsCollectionMigration()
	SportMonksSeasonsHelpers.RegisterSportMonksSeasonsRequestsCollectionMigration()
	SportMonksSeasonsHelpers.RegisterSportMonksSeasonsResponsesCollectionMigration()

	SportMonksMatchDetailsHelpers.RegisterSportMonksMatchDetailsCollectionMigration()
	SportMonksMatchDetailsHelpers.RegisterSportMonksMatchDetailsByFixtureIdRequestsCollectionMigration()
	SportMonksMatchDetailsHelpers.RegisterSportMonksMatchDetailsByFixtureIdResponsesCollectionMigration()

	app.OnRecordAfterCreateSuccess(SportMonksLeaguesHelpers.SportMonksLeaguesRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		leaguesRequestRecordProxy := SportMonksLeaguesHelpers.ConvertUnproxiedRecordToSportMonksLeaguesRequestRecordProxy(e.Record)
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnLeaguesRequestsRecordAfterCreateSuccess: %w", err)
		}

		err = SportMonksLeaguesHelpers.CreateAndSaveLeaguesResponseRecord(app, &leaguesRequestRecordProxy, apiToken)
		if err != nil {
			return fmt.Errorf("CreateAndSaveLeaguesResponseRecord error in OnLeaguesRequestsRecordAfterCreateSuccess: %w", err)
		}

		return e.Next()
	})

	app.OnRecordAfterCreateSuccess(SportMonksSeasonsHelpers.SportMonksSeasonsRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		seasonsRequestRecordProxy := SportMonksSeasonsHelpers.ConvertUnproxiedRecordToSportMonksSeasonsRequestRecordProxy(e.Record)
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnSeasonsRequestsRecordAfterCreateSuccess: %w", err)
		}

		err = SportMonksSeasonsHelpers.FetchSeasonsInSubscriptionAndPersistResponseForRequestRecord(app, &seasonsRequestRecordProxy, apiToken)
		if err != nil {
			return fmt.Errorf("FetchSeasonsInSubscriptionAndPersistResponseForRequestRecord error in OnSeasonsRequestsRecordAfterCreateSuccess: %w", err)
		}

		return e.Next()
	})

	app.OnRecordAfterCreateSuccess(SportMonksFixturesHelpers.SportMonksFixturesBySeasonIdRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		fixturesBySeasonIdRequestRecordProxy := SportMonksFixturesHelpers.ConvertUnproxiedRecordToSportMonksFixturesBySeasonIdRequestRecordProxy(e.Record)
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnFixturesBySeasonIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		err = SportMonksFixturesHelpers.CreateAndSaveFixturesBySeasonIdResponseRecord(app, &fixturesBySeasonIdRequestRecordProxy, apiToken)
		if err != nil {
			return fmt.Errorf("CreateAndSaveFixturesBySeasonIdResponseRecord error in OnFixturesBySeasonIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		return e.Next()
	})

	app.OnRecordAfterCreateSuccess(SportMonksMatchDetailsHelpers.SportMonksMatchDetailsByFixtureIdRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		matchDetailsByFixtureIdRequestRecordProxy := SportMonksMatchDetailsHelpers.ConvertUnproxiedRecordToSportMonksMatchDetailsByFixtureIdRequestRecordProxy(e.Record)
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnMatchDetailsByFixtureIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		err = SportMonksMatchDetailsHelpers.CreateAndSaveMatchDetailsByFixtureIdResponseRecord(app, &matchDetailsByFixtureIdRequestRecordProxy, apiToken)
		if err != nil {
			return fmt.Errorf("CreateAndSaveMatchDetailsByFixtureIdResponseRecord error in OnMatchDetailsByFixtureIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		return e.Next()
	})

	app.OnRecordAfterUpdateSuccess(SportMonksLeaguesHelpers.SportMonksLeaguesResponsesCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		responseRecord := SportMonksLeaguesHelpers.ConvertUnproxiedRecordToSportMonksLeaguesResponseRecordProxy(e.Record)
		if responseRecord.Status() != "success" {
			return e.Next()
		}
		rawData := responseRecord.RawData()
		leagues, err := SportMonksApi.ConvertJsonToLeaguesResponse(rawData)
		if err != nil {
			return fmt.Errorf("convertJsonToLeaguesResponse error in OnLeaguesRequestsRecordAfterCreateSuccess: %w", err)
		}

		for _, league := range leagues.Data {
			leagueRecord, err := SportMonksLeaguesHelpers.CreateSportMonksLeagueRecordProxy(app)
			if err != nil {
				return fmt.Errorf("CreateSportMonksLeagueRecordProxy error in OnLeaguesResponsesRecordAfterUpdateSuccess: %w", err)
			}
			leagueRecord.SetLeagueId(strconv.Itoa(league.ID))
			leagueRecord.SetLeagueName(league.Name)
			leagueRecord.SetLeagueImageUrl(league.ImagePath)
			app.Save(leagueRecord)
		}

		return e.Next()
	})
	app.OnRecordAfterUpdateSuccess(SportMonksSeasonsHelpers.SportMonksSeasonsResponsesCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		responseRecord := SportMonksSeasonsHelpers.ConvertUnproxiedRecordToSportMonksSeasonsResponseRecordProxy(e.Record)
		if responseRecord.Status() != "success" {
			return e.Next()
		}
		// todo: use proxy
		rawData := responseRecord.RawData()
		seasons, err := SportMonksApi.ConvertJsonToSeasonsResponse(rawData)
		if err != nil {
			return fmt.Errorf("convertJsonToSeasonsResponse error in OnSeasonsResponsesRecordAfterUpdateSuccess: %w", err)
		}

		for _, season := range seasons.Data {
			seasonRecordProxy, err := SportMonksSeasonsHelpers.CreateSportMonksSeasonRecordProxy(app)
			if err != nil {
				return fmt.Errorf("CreateSportMonksSeasonRecordProxy error in OnSeasonsResponsesRecordAfterUpdateSuccess: %w", err)
			}
			seasonRecordProxy.SetSeasonId(strconv.Itoa(season.ID))
			seasonRecordProxy.SetSeasonName(season.Name)
			seasonRecordProxy.SetLeagueId(strconv.Itoa(season.LeagueID))
			app.Save(seasonRecordProxy)
		}

		return e.Next()
	})
	app.OnRecordAfterUpdateSuccess(SportMonksFixturesHelpers.SportMonksFixturesBySeasonIdResponsesCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		responseRecord := SportMonksFixturesHelpers.ConvertUnproxiedRecordToSportMonksFixturesBySeasonIdResponseRecordProxy(e.Record)
		if responseRecord.Status() != "success" {
			return e.Next()
		}
		rawData := responseRecord.RawData()
		fixtures, err := SportMonksApi.ConvertJsonToFixturesResponse(rawData)
		if err != nil {
			return fmt.Errorf("convertJsonToFixturesResponse error in OnFixturesResponsesRecordAfterUpdateSuccess: %w", err)
		}
		for _, fixture := range fixtures.Data {
			fixtureRecordProxy, err := SportMonksFixturesHelpers.CreateSportMonksFixtureRecordProxy(app)
			if err != nil {
				return fmt.Errorf("CreateSportMonksFixtureRecordProxy error in OnFixturesResponsesRecordAfterUpdateSuccess: %w", err)
			}
			fixtureRecordProxy.SetFixtureId(strconv.Itoa(fixture.ID))
			fixtureRecordProxy.SetLeagueId(strconv.Itoa(fixture.LeagueID))
			fixtureRecordProxy.SetSeasonId(strconv.Itoa(fixture.SeasonID))
			fixtureRecordProxy.SetFixtureName(fixture.Name)
			fixtureRecordProxy.SetResultInfo(fixture.ResultInfo)
			app.Save(fixtureRecordProxy)
		}

		return e.Next()
	})

}