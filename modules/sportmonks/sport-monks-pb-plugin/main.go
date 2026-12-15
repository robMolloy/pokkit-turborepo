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

var SportMonksLeaguesCollectionName = SportMonksLeaguesHelpers.SportMonksLeaguesCollectionName
var SportMonksLeaguesCollectionId = SportMonksLeaguesHelpers.SportMonksLeaguesCollectionId

type SportMonksLeagueRecordProxy = SportMonksLeaguesHelpers.SportMonksLeagueRecordProxy

var CreateSportMonksLeagueRecordProxy = SportMonksLeaguesHelpers.CreateSportMonksLeagueRecordProxy
var ConvertUnproxiedRecordToSportMonksLeagueRecordProxy = SportMonksLeaguesHelpers.ConvertUnproxiedRecordToSportMonksLeagueRecordProxy
var ConvertUnproxiedRecordsToSportMonksLeagueRecordProxies = SportMonksLeaguesHelpers.ConvertUnproxiedRecordsToSportMonksLeagueRecordProxies

var SportMonksSeasonsCollectionName = SportMonksSeasonsHelpers.SportMonksSeasonsCollectionName
var SportMonksSeasonsCollectionId = SportMonksSeasonsHelpers.SportMonksSeasonsCollectionId

type SportMonksSeasonRecordProxy = SportMonksSeasonsHelpers.SportMonksSeasonRecordProxy

var CreateSportMonksSeasonRecordProxy = SportMonksSeasonsHelpers.CreateSportMonksSeasonRecordProxy
var ConvertUnproxiedRecordToSportMonksSeasonRecordProxy = SportMonksSeasonsHelpers.ConvertUnproxiedRecordToSportMonksSeasonRecordProxy
var ConvertUnproxiedRecordsToSportMonksSeasonRecordProxies = SportMonksSeasonsHelpers.ConvertUnproxiedRecordsToSportMonksSeasonRecordProxies

var SportMonksFixturesCollectionName = SportMonksFixturesHelpers.SportMonksFixturesCollectionName
var SportMonksFixturesCollectionId = SportMonksFixturesHelpers.SportMonksFixturesCollectionId

type SportMonksFixtureRecordProxy = SportMonksFixturesHelpers.SportMonksFixtureRecordProxy

var CreateSportMonksFixtureRecordProxy = SportMonksFixturesHelpers.CreateSportMonksFixtureRecordProxy
var ConvertUnproxiedRecordToSportMonksFixtureRecordProxy = SportMonksFixturesHelpers.ConvertUnproxiedRecordToSportMonksFixtureRecordProxy
var ConvertUnproxiedRecordsToSportMonksFixtureRecordProxies = SportMonksFixturesHelpers.ConvertUnproxiedRecordsToSportMonksFixtureRecordProxies

var SportMonksLeaguesRequestsCollectionName = SportMonksLeaguesRequestsHelpers.SportMonksLeaguesRequestsCollectionName
var SportMonksLeaguesRequestsCollectionId = SportMonksLeaguesRequestsHelpers.SportMonksLeaguesRequestsCollectionId

type SportMonksLeaguesRequestRecordProxy = SportMonksLeaguesRequestsHelpers.SportMonksLeaguesRequestRecordProxy

var CreateSportMonksLeaguesRequestRecordProxy = SportMonksLeaguesRequestsHelpers.CreateSportMonksLeaguesRequestRecordProxy
var ConvertUnproxiedRecordToSportMonksLeaguesRequestRecordProxy = SportMonksLeaguesRequestsHelpers.ConvertUnproxiedRecordToSportMonksLeaguesRequestRecordProxy
var ConvertUnproxiedRecordsToSportMonksLeaguesRequestRecordProxies = SportMonksLeaguesRequestsHelpers.ConvertUnproxiedRecordsToSportMonksLeaguesRequestRecordProxies

var SportMonksSeasonsRequestsCollectionName = SportMonksSeasonsRequestsHelpers.SportMonksSeasonsRequestsCollectionName
var SportMonksSeasonsRequestsCollectionId = SportMonksSeasonsRequestsHelpers.SportMonksSeasonsRequestsCollectionId

type SportMonksSeasonsRequestRecordProxy = SportMonksSeasonsRequestsHelpers.SportMonksSeasonsRequestRecordProxy

var CreateSportMonksSeasonsRequestRecordProxy = SportMonksSeasonsRequestsHelpers.CreateSportMonksSeasonsRequestRecordProxy
var ConvertUnproxiedRecordToSportMonksSeasonsRequestRecordProxy = SportMonksSeasonsRequestsHelpers.ConvertUnproxiedRecordToSportMonksSeasonsRequestRecordProxy
var ConvertUnproxiedRecordsToSportMonksSeasonsRequestRecordProxies = SportMonksSeasonsRequestsHelpers.ConvertUnproxiedRecordsToSportMonksSeasonsRequestRecordProxies

var SportMonksFixturesBySeasonIdRequestsCollectionName = SportMonksFixturesBySeasonIdRequestsHelpers.SportMonksFixturesBySeasonIdRequestsCollectionName
var SportMonksFixturesBySeasonIdRequestsCollectionId = SportMonksFixturesBySeasonIdRequestsHelpers.SportMonksFixturesBySeasonIdRequestsCollectionId

type SportMonksFixturesBySeasonIdRequestRecordProxy = SportMonksFixturesBySeasonIdRequestsHelpers.SportMonksFixturesBySeasonIdRequestRecordProxy

var CreateSportMonksFixturesBySeasonIdRequestRecordProxy = SportMonksFixturesBySeasonIdRequestsHelpers.CreateSportMonksFixturesBySeasonIdRequestRecordProxy
var ConvertUnproxiedRecordToSportMonksFixturesBySeasonIdRequestRecordProxy = SportMonksFixturesBySeasonIdRequestsHelpers.ConvertUnproxiedRecordToSportMonksFixturesBySeasonIdRequestRecordProxy
var ConvertUnproxiedRecordsToSportMonksFixturesBySeasonIdRequestRecordProxies = SportMonksFixturesBySeasonIdRequestsHelpers.ConvertUnproxiedRecordsToSportMonksFixturesBySeasonIdRequestRecordProxies

var SportMonksLeaguesResponsesCollectionName = SportMonksLeaguesResponsesHelpers.SportMonksLeaguesResponsesCollectionName
var SportMonksLeaguesResponsesCollectionId = SportMonksLeaguesResponsesHelpers.SportMonksLeaguesResponsesCollectionId

type SportMonksLeaguesResponseRecordProxy = SportMonksLeaguesResponsesHelpers.SportMonksLeaguesResponseRecordProxy

var CreateSportMonksLeaguesResponseRecordProxy = SportMonksLeaguesResponsesHelpers.CreateSportMonksLeaguesResponseRecordProxy
var ConvertUnproxiedRecordToSportMonksLeaguesResponseRecordProxy = SportMonksLeaguesResponsesHelpers.ConvertUnproxiedRecordToSportMonksLeaguesResponseRecordProxy
var ConvertUnproxiedRecordsToSportMonksLeaguesResponseRecordProxies = SportMonksLeaguesResponsesHelpers.ConvertUnproxiedRecordsToSportMonksLeaguesResponseRecordProxies

var SportMonksSeasonsResponsesCollectionName = SportMonksSeasonsResponsesHelpers.SportMonksSeasonsResponsesCollectionName
var SportMonksSeasonsResponsesCollectionId = SportMonksSeasonsResponsesHelpers.SportMonksSeasonsResponsesCollectionId

type SportMonksSeasonsResponseRecordProxy = SportMonksSeasonsResponsesHelpers.SportMonksSeasonsResponseRecordProxy

var CreateSportMonksSeasonsResponseRecordProxy = SportMonksSeasonsResponsesHelpers.CreateSportMonksSeasonsResponseRecordProxy
var ConvertUnproxiedRecordToSportMonksSeasonsResponseRecordProxy = SportMonksSeasonsResponsesHelpers.ConvertUnproxiedRecordToSportMonksSeasonsResponseRecordProxy
var ConvertUnproxiedRecordsToSportMonksSeasonsResponseRecordProxies = SportMonksSeasonsResponsesHelpers.ConvertUnproxiedRecordsToSportMonksSeasonsResponseRecordProxies

var SportMonksFixturesBySeasonIdResponsesCollectionName = SportMonksFixturesBySeasonIdResponsesHelpers.SportMonksFixturesBySeasonIdResponsesCollectionName
var SportMonksFixturesBySeasonIdResponsesCollectionId = SportMonksFixturesBySeasonIdResponsesHelpers.SportMonksFixturesBySeasonIdResponsesCollectionId

type SportMonksFixturesBySeasonIdResponseRecordProxy = SportMonksFixturesBySeasonIdResponsesHelpers.SportMonksFixturesBySeasonIdResponseRecordProxy

var CreateSportMonksFixturesBySeasonIdResponseRecordProxy = SportMonksFixturesBySeasonIdResponsesHelpers.CreateSportMonksFixturesBySeasonIdResponseRecordProxy
var ConvertUnproxiedRecordToSportMonksFixturesBySeasonIdResponseRecordProxy = SportMonksFixturesBySeasonIdResponsesHelpers.ConvertUnproxiedRecordToSportMonksFixturesBySeasonIdResponseRecordProxy
var ConvertUnproxiedRecordsToSportMonksFixturesBySeasonIdResponseRecordProxies = SportMonksFixturesBySeasonIdResponsesHelpers.ConvertUnproxiedRecordsToSportMonksFixturesBySeasonIdResponseRecordProxies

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

		leaguesResponseRecord, err := SportMonksLeaguesResponsesHelpers.CreateSportMonksLeaguesResponseRecordProxy(app)
		if err != nil {
			return fmt.Errorf("CreateSportMonksLeaguesResponseRecordProxy error in OnLeaguesRequestsRecordAfterCreateSuccess: %w", err)
		}

		leaguesResponseRecord.SetStatus("pending")
		leaguesResponseRecord.SetRequestRelationId(e.Record.Id)
		err = app.Save(leaguesResponseRecord)
		if err != nil {
			return fmt.Errorf("save error in OnLeaguesRequestsRecordAfterCreateSuccess: %w", err)
		}

		leagues, err := SportMonksApi.FetchLeaguesInSubscription(apiToken)
		if err != nil {
			leaguesResponseRecord.SetRawData(err.Error())
			leaguesResponseRecord.SetStatus("error")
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

		seasonsResponseRecord.SetStatus("pending")
		seasonsResponseRecord.SetRequestRelationId(e.Record.Id)
		err = app.Save(seasonsResponseRecord)
		if err != nil {
			return fmt.Errorf("save error in OnSeasonsRequestsRecordAfterCreateSuccess: %w", err)
		}

		seasons, err := SportMonksApi.FetchSeasonsInSubscription(apiToken)
		if err != nil {
			seasonsResponseRecord.SetStatus("error")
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
			fixturesResponseRecord.SetStatus("error")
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