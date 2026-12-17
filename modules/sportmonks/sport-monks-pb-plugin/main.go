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

func CreateAndSaveLeaguesResponseRecord(app pbCore.App, leaguesRequestRecordProxy *SportMonksLeaguesHelpers.SportMonksLeaguesRequestRecordProxy, apiToken string) error {
	leaguesResponseRecordProxy, err := SportMonksLeaguesHelpers.CreateSportMonksLeaguesResponseRecordProxy(app)
	if err != nil {
		return fmt.Errorf("CreateSportMonksLeaguesResponseRecordProxy error in createAndSaveLeaguesResponseRecord: %w", err)
	}

	leaguesResponseRecordProxy.SetStatus("pending")
	leaguesResponseRecordProxy.SetRequestRelationId(leaguesRequestRecordProxy.Id)
	err = app.Save(leaguesResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in createAndSaveLeaguesResponseRecord: %w", err)
	}

	leagues, err := SportMonksApi.FetchLeaguesInSubscription(apiToken)
	if err != nil {
		leaguesResponseRecordProxy.SetRawData(err.Error())
		leaguesResponseRecordProxy.SetStatus("failed")
	} else {
		leaguesResponseRecordProxy.SetRawData(leagues)
		leaguesResponseRecordProxy.SetStatus("success")
	}

	err = app.Save(leaguesResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in createAndSaveLeaguesResponseRecord: %w", err)
	}

	return nil
}

func CreateAndSaveSeasonsResponseRecord(app pbCore.App, seasonsRequestRecordProxy *SportMonksSeasonsHelpers.SportMonksSeasonsRequestRecordProxy, apiToken string) error {
	seasonsResponseRecordProxy, err := SportMonksSeasonsHelpers.CreateSportMonksSeasonsResponseRecordProxy(app)
	if err != nil {
		return fmt.Errorf("CreateSportMonksSeasonsResponseRecordProxy error in createAndSaveSeasonsResponseRecord: %w", err)
	}

	seasonsResponseRecordProxy.SetStatus("pending")
	seasonsResponseRecordProxy.SetRequestRelationId(seasonsRequestRecordProxy.Id)
	err = app.Save(seasonsResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in createAndSaveSeasonsResponseRecord: %w", err)
	}

	seasons, err := SportMonksApi.FetchSeasonsInSubscription(apiToken)
	if err != nil {
		seasonsResponseRecordProxy.SetRawData(err.Error())
		seasonsResponseRecordProxy.SetStatus("failed")
	} else {
		seasonsResponseRecordProxy.SetRawData(seasons)
		seasonsResponseRecordProxy.SetStatus("success")
	}

	err = app.Save(seasonsResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in createAndSaveSeasonsResponseRecord: %w", err)
	}

	return nil
}

func CreateAndSaveFixturesBySeasonIdResponseRecord(app pbCore.App, fixturesBySeasonIdRequestRecordProxy *SportMonksFixturesHelpers.SportMonksFixturesBySeasonIdRequestRecordProxy, apiToken string) error {
	fixturesResponseRecordProxy, err := SportMonksFixturesHelpers.CreateSportMonksFixturesBySeasonIdResponseRecordProxy(app)
	if err != nil {
		return fmt.Errorf("CreateSportMonksFixturesBySeasonIdResponseRecordProxy error in createAndSaveFixturesBySeasonIdResponseRecord: %w", err)
	}

	fixturesResponseRecordProxy.SetStatus("pending")
	fixturesResponseRecordProxy.SetRequestRelationId(fixturesBySeasonIdRequestRecordProxy.Id)
	err = app.Save(fixturesResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in createAndSaveFixturesBySeasonIdResponseRecord: %w", err)
	}

	fixtures, err := SportMonksApi.FetchFixturesBySeasonId(apiToken, fixturesBySeasonIdRequestRecordProxy.SportmonksSeasonId())
	if err != nil {
		fixturesResponseRecordProxy.SetRawData(err.Error())
		fixturesResponseRecordProxy.SetStatus("failed")
	} else {
		fixturesResponseRecordProxy.SetRawData(fixtures)
		fixturesResponseRecordProxy.SetStatus("success")
	}

	err = app.Save(fixturesResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in createAndSaveFixturesBySeasonIdResponseRecord: %w", err)
	}

	return nil
}

func CreateAndSaveMatchDetailsByFixtureIdResponseRecord(app pbCore.App, matchDetailsByFixtureIdRequestRecordProxy *SportMonksMatchDetailsHelpers.SportMonksMatchDetailsByFixtureIdRequestRecordProxy, apiToken string) error {
	matchDetailsResponseRecordProxy, err := SportMonksMatchDetailsHelpers.CreateSportMonksMatchDetailsByFixtureIdResponseRecordProxy(app)
	if err != nil {
		return fmt.Errorf("CreateSportMonksMatchDetailsByFixtureIdResponseRecordProxy error in createAndSaveMatchDetailsByFixtureIdResponseRecord: %w", err)
	}

	matchDetailsResponseRecordProxy.SetStatus("pending")
	matchDetailsResponseRecordProxy.SetRequestRelationId(matchDetailsByFixtureIdRequestRecordProxy.Id)
	err = app.Save(matchDetailsResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in createAndSaveMatchDetailsByFixtureIdResponseRecord: %w", err)
	}

	matchDetails, err := SportMonksApi.FetchMatchDetailsByFixtureId(apiToken, matchDetailsByFixtureIdRequestRecordProxy.SportmonksFixtureId())
	if err != nil {
		matchDetailsResponseRecordProxy.SetRawData(err.Error())
		matchDetailsResponseRecordProxy.SetStatus("failed")
	} else {
		matchDetailsResponseRecordProxy.SetRawData(matchDetails)
		matchDetailsResponseRecordProxy.SetStatus("success")
	}

	err = app.Save(matchDetailsResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in createAndSaveMatchDetailsByFixtureIdResponseRecord: %w", err)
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

		err = CreateAndSaveLeaguesResponseRecord(app, &leaguesRequestRecordProxy, apiToken)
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

		err = CreateAndSaveSeasonsResponseRecord(app, &seasonsRequestRecordProxy, apiToken)
		if err != nil {
			return fmt.Errorf("CreateAndSaveSeasonsResponseRecord error in OnSeasonsRequestsRecordAfterCreateSuccess: %w", err)
		}

		return e.Next()
	})

	app.OnRecordAfterCreateSuccess(SportMonksFixturesHelpers.SportMonksFixturesBySeasonIdRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		fixturesBySeasonIdRequestRecordProxy := SportMonksFixturesHelpers.ConvertUnproxiedRecordToSportMonksFixturesBySeasonIdRequestRecordProxy(e.Record)
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnFixturesBySeasonIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		err = CreateAndSaveFixturesBySeasonIdResponseRecord(app, &fixturesBySeasonIdRequestRecordProxy, apiToken)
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

		err = CreateAndSaveMatchDetailsByFixtureIdResponseRecord(app, &matchDetailsByFixtureIdRequestRecordProxy, apiToken)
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
