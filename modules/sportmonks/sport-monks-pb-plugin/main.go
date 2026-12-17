package sportMonksPbPlugin

import (
	"fmt"
	"strconv"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksFixturesBySeasonIdRequestsHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksFixturesBySeasonIdResponsesHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksFixturesHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksLeaguesHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksLeaguesRequestsHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksLeaguesResponsesHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksMatchDetailsByFixtureIdRequestsHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksMatchDetailsByFixtureIdResponsesHelpers"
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
	SportMonksMatchDetailsByFixtureIdRequestsHelpers.RegisterSportMonksMatchDetailsByFixtureIdRequestsCollectionMigration()
	SportMonksMatchDetailsByFixtureIdResponsesHelpers.RegisterSportMonksMatchDetailsByFixtureIdResponsesCollectionMigration()

	app.OnRecordAfterCreateSuccess(SportMonksLeaguesRequestsHelpers.SportMonksLeaguesRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnLeaguesRequestsRecordAfterCreateSuccess: %w", err)
		}

		leaguesResponseRecord, err := SportMonksLeaguesResponsesHelpers.CreateSportMonksLeaguesResponseRecordProxy(app)
		if err != nil {
			return fmt.Errorf("CreateSportMonksLeaguesResponseRecordProxy error in OnLeaguesRequestsRecordAfterCreateSuccess: %w", err)
		}

		leaguesRequestRecord := SportMonksLeaguesRequestsHelpers.ConvertUnproxiedRecordToSportMonksLeaguesRequestRecordProxy(e.Record)

		leaguesResponseRecord.SetStatus("pending")
		leaguesResponseRecord.SetRequestRelationId(leaguesRequestRecord.Id)
		err = app.Save(leaguesResponseRecord)
		if err != nil {
			return fmt.Errorf("save error in OnLeaguesRequestsRecordAfterCreateSuccess: %w", err)
		}

		leagues, err := SportMonksApi.FetchLeaguesInSubscription(apiToken)
		if err != nil {
			leaguesResponseRecord.SetRawData(err.Error())
			leaguesResponseRecord.SetStatus("failed")
		} else {
			leaguesResponseRecord.SetRawData(leagues)
			leaguesResponseRecord.SetStatus("success")
		}

		err = app.Save(leaguesResponseRecord)
		if err != nil {
			return fmt.Errorf("save error in OnLeaguesRequestsRecordAfterCreateSuccess: %w", err)
		}

		return e.Next()
	})

	app.OnRecordAfterCreateSuccess(SportMonksSeasonsRequestsHelpers.SportMonksSeasonsRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnSeasonsRequestsRecordAfterCreateSuccess: %w", err)
		}

		seasonsResponseRecord, err := SportMonksSeasonsResponsesHelpers.CreateSportMonksSeasonsResponseRecordProxy(app)
		if err != nil {
			return fmt.Errorf("CreateSportMonksSeasonsResponseRecordProxy error in OnSeasonsRequestsRecordAfterCreateSuccess: %w", err)
		}

		seasonsRequestRecord := SportMonksSeasonsRequestsHelpers.ConvertUnproxiedRecordToSportMonksSeasonsRequestRecordProxy(e.Record)

		seasonsResponseRecord.SetStatus("pending")
		seasonsResponseRecord.SetRequestRelationId(seasonsRequestRecord.Id)
		err = app.Save(seasonsResponseRecord)
		if err != nil {
			return fmt.Errorf("save error in OnSeasonsRequestsRecordAfterCreateSuccess: %w", err)
		}

		seasons, err := SportMonksApi.FetchSeasonsInSubscription(apiToken)
		if err != nil {
			seasonsResponseRecord.SetStatus("failed")
			seasonsResponseRecord.SetRawData(err.Error())
		} else {
			seasonsResponseRecord.SetStatus("success")
			seasonsResponseRecord.SetRawData(seasons)
		}

		err = app.Save(seasonsResponseRecord)
		if err != nil {
			return fmt.Errorf("save error in OnSeasonsRequestsRecordAfterCreateSuccess: %w", err)
		}

		return e.Next()
	})

	app.OnRecordAfterCreateSuccess(SportMonksFixturesBySeasonIdRequestsHelpers.SportMonksFixturesBySeasonIdRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnFixturesBySeasonIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		requestRecord := SportMonksFixturesBySeasonIdRequestsHelpers.ConvertUnproxiedRecordToSportMonksFixturesBySeasonIdRequestRecordProxy(e.Record)

		fixturesResponseRecord, err := SportMonksFixturesBySeasonIdResponsesHelpers.CreateSportMonksFixturesBySeasonIdResponseRecordProxy(app)
		if err != nil {
			return fmt.Errorf("CreateSportMonksFixturesBySeasonIdResponseRecordProxy error in OnFixturesBySeasonIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		fixturesResponseRecord.SetStatus("pending")
		fixturesResponseRecord.SetRequestRelationId(e.Record.Id)
		err = app.Save(fixturesResponseRecord)
		if err != nil {
			return fmt.Errorf("save error in OnFixturesBySeasonIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		fixtures, err := SportMonksApi.FetchFixturesBySeasonId(apiToken, requestRecord.SportmonksSeasonId())
		if err != nil {
			fixturesResponseRecord.SetStatus("failed")
			fixturesResponseRecord.SetRawData(err.Error())
		} else {
			fixturesResponseRecord.SetStatus("success")
			fixturesResponseRecord.SetRawData(fixtures)
		}
		err = app.Save(fixturesResponseRecord)
		if err != nil {
			return fmt.Errorf("save error in OnFixturesBySeasonIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		return e.Next()
	})

	app.OnRecordAfterCreateSuccess(SportMonksMatchDetailsByFixtureIdRequestsHelpers.SportMonksMatchDetailsByFixtureIdRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnMatchDetailsByFixtureIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		requestRecord := SportMonksMatchDetailsByFixtureIdRequestsHelpers.ConvertUnproxiedRecordToSportMonksMatchDetailsByFixtureIdRequestRecordProxy(e.Record)

		matchDetailsResponseRecord, err := SportMonksMatchDetailsByFixtureIdResponsesHelpers.CreateSportMonksMatchDetailsByFixtureIdResponseRecordProxy(app)
		if err != nil {
			return fmt.Errorf("CreateSportMonksMatchDetailsByFixtureIdResponseRecordProxy error in OnMatchDetailsByFixtureIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		matchDetailsResponseRecord.SetStatus("pending")
		matchDetailsResponseRecord.SetRequestRelationId(e.Record.Id)
		err = app.Save(matchDetailsResponseRecord)
		if err != nil {
			return fmt.Errorf("save error in OnMatchDetailsByFixtureIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		matchDetails, err := SportMonksApi.FetchMatchDetailsByFixtureId(apiToken, requestRecord.SportmonksFixtureId())
		if err != nil {
			matchDetailsResponseRecord.SetStatus("failed")
			matchDetailsResponseRecord.SetRawData(err.Error())
		} else {
			matchDetailsResponseRecord.SetStatus("success")
			matchDetailsResponseRecord.SetRawData(matchDetails)
		}
		err = app.Save(matchDetailsResponseRecord)
		if err != nil {
			return fmt.Errorf("save error in OnMatchDetailsByFixtureIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		return e.Next()
	})

	app.OnRecordAfterUpdateSuccess(SportMonksLeaguesResponsesHelpers.SportMonksLeaguesResponsesCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		responseRecord := SportMonksLeaguesResponsesHelpers.ConvertUnproxiedRecordToSportMonksLeaguesResponseRecordProxy(e.Record)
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
	app.OnRecordAfterUpdateSuccess(SportMonksSeasonsResponsesHelpers.SportMonksSeasonsResponsesCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		responseRecord := SportMonksSeasonsResponsesHelpers.ConvertUnproxiedRecordToSportMonksSeasonsResponseRecordProxy(e.Record)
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
	app.OnRecordAfterUpdateSuccess(SportMonksFixturesBySeasonIdResponsesHelpers.SportMonksFixturesBySeasonIdResponsesCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		responseRecord := SportMonksFixturesBySeasonIdResponsesHelpers.ConvertUnproxiedRecordToSportMonksFixturesBySeasonIdResponseRecordProxy(e.Record)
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
