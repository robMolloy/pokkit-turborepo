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

func createLeagueRecordsFromLeaguesResponseIfSuccess(app pbCore.App, leaguesResponseRecordProxy *SportMonksLeaguesHelpers.SportMonksLeaguesResponseRecordProxy) error {
	if leaguesResponseRecordProxy.Status() != "success" {
		return nil
	}
	rawData := leaguesResponseRecordProxy.RawData()
	leaguesResponse, err := SportMonksApi.ConvertJsonToLeaguesResponse(rawData)
	if err != nil {
		return fmt.Errorf("convertJsonToLeaguesResponse error in createLeagueRecordsFromLeaguesResponseIfSuccess: %w", err)
	}

	for _, league := range leaguesResponse.Data {
		leagueRecordProxy, err := SportMonksLeaguesHelpers.CreateSportMonksLeagueRecordProxy(app)
		if err != nil {
			return fmt.Errorf("CreateSportMonksLeagueRecordProxy error in createLeagueRecordsFromLeaguesResponseIfSuccess: %w", err)
		}
		leagueRecordProxy.SetLeagueId(strconv.Itoa(league.ID))
		leagueRecordProxy.SetLeagueName(league.Name)
		leagueRecordProxy.SetLeagueImageUrl(league.ImagePath)
		app.Save(leagueRecordProxy)
	}

	return nil
}

func createSeasonRecordsFromSeasonsResponseIfSuccess(app pbCore.App, seasonsResponseRecordProxy *SportMonksSeasonsHelpers.SportMonksSeasonsResponseRecordProxy) error {
	if seasonsResponseRecordProxy.Status() != "success" {
		return nil
	}
	rawData := seasonsResponseRecordProxy.RawData()
	seasonsResponse, err := SportMonksApi.ConvertJsonToSeasonsResponse(rawData)
	if err != nil {
		return fmt.Errorf("convertJsonToSeasonsResponse error in createSeasonRecordsFromSeasonsResponseIfSuccess: %w", err)
	}

	for _, season := range seasonsResponse.Data {
		seasonRecordProxy, err := SportMonksSeasonsHelpers.CreateSportMonksSeasonRecordProxy(app)
		if err != nil {
			return fmt.Errorf("CreateSportMonksSeasonRecordProxy error in createSeasonRecordsFromSeasonsResponseIfSuccess: %w", err)
		}
		seasonRecordProxy.SetSeasonId(strconv.Itoa(season.ID))
		seasonRecordProxy.SetSeasonName(season.Name)
		seasonRecordProxy.SetLeagueId(strconv.Itoa(season.LeagueID))
		app.Save(seasonRecordProxy)
	}

	return nil
}

func createFixtureRecordsFromFixturesResponseIfSuccess(app pbCore.App, fixturesResponseRecordProxy *SportMonksFixturesHelpers.SportMonksFixturesBySeasonIdResponseRecordProxy) error {
	if fixturesResponseRecordProxy.Status() != "success" {
		return nil
	}
	rawData := fixturesResponseRecordProxy.RawData()
	fixturesResponse, err := SportMonksApi.ConvertJsonToFixturesResponse(rawData)
	if err != nil {
		return fmt.Errorf("convertJsonToFixturesResponse error in createFixtureRecordsFromFixturesResponseIfSuccess: %w", err)
	}

	for _, fixture := range fixturesResponse.Data {
		fixtureRecordProxy, err := SportMonksFixturesHelpers.CreateSportMonksFixtureRecordProxy(app)
		if err != nil {
			return fmt.Errorf("CreateSportMonksFixtureRecordProxy error in createFixtureRecordsFromFixturesResponseIfSuccess: %w", err)
		}
		fixtureRecordProxy.SetFixtureId(strconv.Itoa(fixture.ID))
		fixtureRecordProxy.SetLeagueId(strconv.Itoa(fixture.LeagueID))
		fixtureRecordProxy.SetSeasonId(strconv.Itoa(fixture.SeasonID))
		fixtureRecordProxy.SetFixtureName(fixture.Name)
		fixtureRecordProxy.SetResultInfo(fixture.ResultInfo)
		app.Save(fixtureRecordProxy)
	}

	return nil
}

func createMatchDetailsRecordFromMatchDetailsResponseIfSuccess(app pbCore.App, matchDetailsResponseRecordProxy *SportMonksMatchDetailsHelpers.SportMonksMatchDetailsByFixtureIdResponseRecordProxy) error {
	if matchDetailsResponseRecordProxy.Status() != "success" {
		return nil
	}
	rawData := matchDetailsResponseRecordProxy.RawData()
	matchDetailsResponse, err := SportMonksApi.ConvertJsonToMatchDetailsResponse(rawData)
	if err != nil {
		return fmt.Errorf("ConvertJsonToMatchDetailsResponse error in createMatchDetailsRecordFromMatchDetailsResponseIfSuccess: %w", err)
	}

	scoreString, err := SportMonksApi.GetFinalScoreFromScores(matchDetailsResponse.Data.Scores)
	if err != nil {
		return fmt.Errorf("GetFinalScoreFromScores error in createMatchDetailsRecordFromMatchDetailsResponseIfSuccess: %w", err)
	}

	matchDetailsRecordProxy, err := SportMonksMatchDetailsHelpers.CreateSportMonksMatchDetailsRecordProxy(app)
	if err != nil {
		return fmt.Errorf("CreateSportMonksMatchDetailsRecordProxy error in createMatchDetailsRecordFromMatchDetailsResponseIfSuccess: %w", err)
	}
	matchDetailsRecordProxy.SetScore(scoreString)
	if err := app.Save(matchDetailsRecordProxy); err != nil {
		return fmt.Errorf("save error in createMatchDetailsRecordFromMatchDetailsResponseIfSuccess: %w", err)
	}

	return nil
}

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

		err = SportMonksLeaguesHelpers.FetchLeaguesResponseFromRequestRecord(app, &leaguesRequestRecordProxy, apiToken)
		if err != nil {
			return fmt.Errorf("FetchLeaguesResponseFromRequestRecord error in OnLeaguesRequestsRecordAfterCreateSuccess: %w", err)
		}

		return e.Next()
	})

	app.OnRecordAfterCreateSuccess(SportMonksSeasonsHelpers.SportMonksSeasonsRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		seasonsRequestRecordProxy := SportMonksSeasonsHelpers.ConvertUnproxiedRecordToSportMonksSeasonsRequestRecordProxy(e.Record)
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnSeasonsRequestsRecordAfterCreateSuccess: %w", err)
		}

		err = SportMonksSeasonsHelpers.FetchSeasonsResponseFromRequestRecord(app, &seasonsRequestRecordProxy, apiToken)
		if err != nil {
			return fmt.Errorf("FetchSeasonsResponseFromRequestRecord error in OnSeasonsRequestsRecordAfterCreateSuccess: %w", err)
		}

		return e.Next()
	})

	app.OnRecordAfterCreateSuccess(SportMonksFixturesHelpers.SportMonksFixturesBySeasonIdRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		fixturesBySeasonIdRequestRecordProxy := SportMonksFixturesHelpers.ConvertUnproxiedRecordToSportMonksFixturesBySeasonIdRequestRecordProxy(e.Record)
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnFixturesBySeasonIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		err = SportMonksFixturesHelpers.FetchFixturesResponseFromRequestRecord(app, &fixturesBySeasonIdRequestRecordProxy, apiToken)
		if err != nil {
			return fmt.Errorf("FetchFixturesResponseFromRequestRecord error in OnFixturesBySeasonIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		return e.Next()
	})

	app.OnRecordAfterCreateSuccess(SportMonksMatchDetailsHelpers.SportMonksMatchDetailsByFixtureIdRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		matchDetailsByFixtureIdRequestRecordProxy := SportMonksMatchDetailsHelpers.ConvertUnproxiedRecordToSportMonksMatchDetailsByFixtureIdRequestRecordProxy(e.Record)
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnMatchDetailsByFixtureIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		err = SportMonksMatchDetailsHelpers.FetchMatchDetailsResponseFromRequestRecord(app, &matchDetailsByFixtureIdRequestRecordProxy, apiToken)
		if err != nil {
			return fmt.Errorf("FetchMatchDetailsResponseFromRequestRecord error in OnMatchDetailsByFixtureIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		return e.Next()
	})

	app.OnRecordAfterUpdateSuccess(SportMonksLeaguesHelpers.SportMonksLeaguesResponsesCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		responseRecordProxy := SportMonksLeaguesHelpers.ConvertUnproxiedRecordToSportMonksLeaguesResponseRecordProxy(e.Record)
		err := createLeagueRecordsFromLeaguesResponseIfSuccess(app, &responseRecordProxy)
		if err != nil {
			return fmt.Errorf("createLeagueRecordsFromLeaguesResponseIfSuccess error in OnLeaguesResponsesRecordAfterUpdateSuccess: %w", err)
		}
		return e.Next()
	})
	app.OnRecordAfterUpdateSuccess(SportMonksSeasonsHelpers.SportMonksSeasonsResponsesCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		responseRecordProxy := SportMonksSeasonsHelpers.ConvertUnproxiedRecordToSportMonksSeasonsResponseRecordProxy(e.Record)
		err := createSeasonRecordsFromSeasonsResponseIfSuccess(app, &responseRecordProxy)
		if err != nil {
			return fmt.Errorf("createSeasonRecordsFromSeasonsResponseIfSuccess error in OnSeasonsResponsesRecordAfterUpdateSuccess: %w", err)
		}
		return e.Next()
	})
	app.OnRecordAfterUpdateSuccess(SportMonksFixturesHelpers.SportMonksFixturesBySeasonIdResponsesCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		responseRecordProxy := SportMonksFixturesHelpers.ConvertUnproxiedRecordToSportMonksFixturesBySeasonIdResponseRecordProxy(e.Record)
		err := createFixtureRecordsFromFixturesResponseIfSuccess(app, &responseRecordProxy)
		if err != nil {
			return fmt.Errorf("createFixtureRecordsFromFixturesResponseIfSuccess error in OnFixturesResponsesRecordAfterUpdateSuccess: %w", err)
		}
		return e.Next()
	})
	app.OnRecordAfterUpdateSuccess(SportMonksMatchDetailsHelpers.SportMonksMatchDetailsByFixtureIdResponsesCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		responseRecordProxy := SportMonksMatchDetailsHelpers.ConvertUnproxiedRecordToSportMonksMatchDetailsByFixtureIdResponseRecordProxy(e.Record)
		err := createMatchDetailsRecordFromMatchDetailsResponseIfSuccess(app, &responseRecordProxy)
		if err != nil {
			return fmt.Errorf("createMatchDetailsRecordFromMatchDetailsResponseIfSuccess error in OnMatchDetailsResponsesRecordAfterUpdateSuccess: %w", err)
		}
		return e.Next()
	})

}
