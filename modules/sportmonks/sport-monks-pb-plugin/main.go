package sportMonksPbPlugin

import (
	"fmt"
	"log"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksFixturesHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksLeaguesHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksMatchDetailsHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksSeasonsHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksStandingsHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksTeamsHelpers"
)

func Bind(app pbCore.App, getSportMonksApiToken func() (string, error)) {
	SportMonksLeaguesHelpers.RegisterMigrationE1_SportMonksLeaguesCollection()
	SportMonksLeaguesHelpers.RegisterMigrationE2_SportMonksLeaguesRequestsCollection()
	SportMonksLeaguesHelpers.RegisterMigrationE3_SportMonksLeaguesResponsesCollection()

	SportMonksFixturesHelpers.RegisterMigrationF1_SportMonksFixturesCollection()
	SportMonksFixturesHelpers.RegisterMigrationF2_SportMonksFixturesBySeasonIdRequestsCollection()
	SportMonksFixturesHelpers.RegisterMigrationF3_SportMonksFixturesBySeasonIdResponsesCollection()

	SportMonksSeasonsHelpers.RegisterMigrationG1_SportMonksSeasonsCollection()
	SportMonksSeasonsHelpers.RegisterMigrationG2_SportMonksSeasonsRequestsCollection()
	SportMonksSeasonsHelpers.RegisterMigrationG3_SportMonksSeasonsResponsesCollection()

	SportMonksMatchDetailsHelpers.RegisterMigrationH3_SportMonksMatchDetailsCollection()
	SportMonksMatchDetailsHelpers.RegisterMigrationH1_SportMonksMatchDetailsByFixtureIdRequestsCollection()
	SportMonksMatchDetailsHelpers.RegisterMigrationH2_SportMonksMatchDetailSingularResponsesCollection()
	SportMonksMatchDetailsHelpers.RegisterMigrationH4_SportMonksMatchDetailsWatcherRequestsByFixtureIdCollection()
	SportMonksMatchDetailsHelpers.RegisterMigrationH5_SportMonksMatchDetailsWatcherByFixtureIdCollection()
	SportMonksMatchDetailsHelpers.RegisterMigrationH6_SportMonksMatchDetailsByDateRangeRequestsCollection()
	SportMonksMatchDetailsHelpers.RegisterMigrationH7_SportMonksMatchDetailPluralResponsesCollection()

	SportMonksTeamsHelpers.RegisterMigrationI1_SportMonksTeamsCollection()
	SportMonksTeamsHelpers.RegisterMigrationI2_SportMonksTeamsBySeasonIdRequestsCollection()
	SportMonksTeamsHelpers.RegisterMigrationI3_SportMonksTeamsBySeasonIdResponsesCollection()

	SportMonksStandingsHelpers.RegisterMigrationJ1_SportMonksStandingsCollection()
	SportMonksStandingsHelpers.RegisterMigrationJ2_SportMonksStandingsRequestsCollection()
	SportMonksStandingsHelpers.RegisterMigrationJ3_SportMonksStandingsResponsesCollection()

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

	app.OnRecordAfterCreateSuccess(SportMonksStandingsHelpers.SportMonksStandingsRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		standingsRequestRecordProxy := SportMonksStandingsHelpers.ConvertUnproxiedRecordToSportMonksStandingsRequestRecordProxy(e.Record)
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnStandingsRequestsRecordAfterCreateSuccess: %w", err)
		}

		err = SportMonksStandingsHelpers.FetchStandingsResponseFromRequestRecord(app, &standingsRequestRecordProxy, apiToken)
		if err != nil {
			return fmt.Errorf("FetchStandingsResponseFromRequestRecord error in OnStandingsRequestsRecordAfterCreateSuccess: %w", err)
		}

		return e.Next()
	})

	app.OnRecordAfterCreateSuccess(SportMonksTeamsHelpers.SportMonksTeamsBySeasonIdRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		teamsBySeasonIdRequestRecordProxy := SportMonksTeamsHelpers.ConvertUnproxiedRecordToSportMonksTeamsBySeasonIdRequestRecordProxy(e.Record)
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnTeamsBySeasonIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		err = SportMonksTeamsHelpers.FetchTeamsResponseFromRequestRecord(app, &teamsBySeasonIdRequestRecordProxy, apiToken)
		if err != nil {
			return fmt.Errorf("FetchTeamsResponseFromRequestRecord error in OnTeamsBySeasonIdRequestsRecordAfterCreateSuccess: %w", err)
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

	app.OnRecordAfterCreateSuccess(SportMonksMatchDetailsHelpers.SportMonksMatchDetailsByDateRangeRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		matchDetailsByDateRangeRequestRecordProxy := SportMonksMatchDetailsHelpers.ConvertUnproxiedRecordToSportMonksMatchDetailsByDateRangeRequestRecordProxy(e.Record)
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnMatchDetailsByDateRangeRequestsRecordAfterCreateSuccess: %w", err)
		}

		err = SportMonksMatchDetailsHelpers.FetchMatchDetailsByDateRangeResponseFromRequestRecord(app, &matchDetailsByDateRangeRequestRecordProxy, apiToken)
		if err != nil {
			return fmt.Errorf("FetchMatchDetailsByDateRangeResponseFromRequestRecord error in OnMatchDetailsByDateRangeRequestsRecordAfterCreateSuccess: %w", err)
		}

		return e.Next()
	})

	app.OnRecordAfterCreateSuccess(SportMonksMatchDetailsHelpers.SportMonksMatchDetailsWatcherRequestsByFixtureIdCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		watcherRequestRecordProxy := SportMonksMatchDetailsHelpers.ConvertUnproxiedRecordToSportMonksMatchDetailsWatcherRequestByFixtureIdRecordProxy(e.Record)
		err := SportMonksMatchDetailsHelpers.CreateMatchDetailsWatcherRecordFromWatcherRequestRecord(app, &watcherRequestRecordProxy)
		if err != nil {
			return fmt.Errorf("CreateMatchDetailsWatcherRecordFromWatcherRequestRecord error in OnMatchDetailsWatcherRequestsByFixtureIdRecordAfterCreateSuccess: %w", err)
		}

		return e.Next()
	})

	app.OnRecordAfterUpdateSuccess(SportMonksLeaguesHelpers.SportMonksLeaguesResponsesCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		responseRecordProxy := SportMonksLeaguesHelpers.ConvertUnproxiedRecordToSportMonksLeaguesResponseRecordProxy(e.Record)
		err := SportMonksLeaguesHelpers.UpsertLeagueRecordsFromLeaguesResponseIfSuccess(app, &responseRecordProxy)
		if err != nil {
			return fmt.Errorf("UpsertLeagueRecordsFromLeaguesResponseIfSuccess error in OnLeaguesResponsesRecordAfterUpdateSuccess: %w", err)
		}
		return e.Next()
	})
	app.OnRecordAfterUpdateSuccess(SportMonksSeasonsHelpers.SportMonksSeasonsResponsesCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		responseRecordProxy := SportMonksSeasonsHelpers.ConvertUnproxiedRecordToSportMonksSeasonsResponseRecordProxy(e.Record)
		err := SportMonksSeasonsHelpers.UpsertSeasonRecordsFromSeasonsResponseIfSuccess(app, &responseRecordProxy)
		if err != nil {
			return fmt.Errorf("UpsertSeasonRecordsFromSeasonsResponseIfSuccess error in OnSeasonsResponsesRecordAfterUpdateSuccess: %w", err)
		}
		return e.Next()
	})
	app.OnRecordAfterUpdateSuccess(SportMonksFixturesHelpers.SportMonksFixturesBySeasonIdResponsesCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		responseRecordProxy := SportMonksFixturesHelpers.ConvertUnproxiedRecordToSportMonksFixturesBySeasonIdResponseRecordProxy(e.Record)
		err := SportMonksFixturesHelpers.UpsertFixtureRecordsFromFixturesResponseIfSuccess(app, &responseRecordProxy)
		if err != nil {
			return fmt.Errorf("UpsertFixtureRecordsFromFixturesResponseIfSuccess error in OnFixturesResponsesRecordAfterUpdateSuccess: %w", err)
		}
		return e.Next()
	})
	app.OnRecordAfterUpdateSuccess(SportMonksTeamsHelpers.SportMonksTeamsBySeasonIdResponsesCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		responseRecordProxy := SportMonksTeamsHelpers.ConvertUnproxiedRecordToSportMonksTeamsBySeasonIdResponseRecordProxy(e.Record)
		err := SportMonksTeamsHelpers.UpsertTeamRecordsFromTeamsResponseIfSuccess(app, &responseRecordProxy)
		if err != nil {
			return fmt.Errorf("UpsertTeamRecordsFromTeamsResponseIfSuccess error in OnTeamsResponsesRecordAfterUpdateSuccess: %w", err)
		}
		return e.Next()
	})
	app.OnRecordAfterUpdateSuccess(SportMonksStandingsHelpers.SportMonksStandingsResponsesCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		responseRecordProxy := SportMonksStandingsHelpers.ConvertUnproxiedRecordToSportMonksStandingsResponseRecordProxy(e.Record)
		err := SportMonksStandingsHelpers.UpsertStandingRecordsFromStandingsResponseIfSuccess(app, &responseRecordProxy)
		if err != nil {
			return fmt.Errorf("UpsertStandingRecordsFromStandingsResponseIfSuccess error in OnStandingsResponsesRecordAfterUpdateSuccess: %w", err)
		}
		return e.Next()
	})
	app.OnRecordAfterUpdateSuccess(SportMonksMatchDetailsHelpers.SportMonksMatchDetailSingularResponsesCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		responseRecordProxy := SportMonksMatchDetailsHelpers.ConvertUnproxiedRecordToSportMonksMatchDetailSingularResponseRecordProxy(e.Record)
		err := SportMonksMatchDetailsHelpers.UpsertMatchDetailsRecordFromMatchDetailsResponseIfSuccess(app, &responseRecordProxy)
		if err != nil {
			return fmt.Errorf("UpsertMatchDetailsRecordFromMatchDetailsResponseIfSuccess error in OnMatchDetailsResponsesRecordAfterUpdateSuccess: %w", err)
		}
		return e.Next()
	})
	app.OnRecordAfterUpdateSuccess(SportMonksMatchDetailsHelpers.SportMonksMatchDetailPluralResponsesCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		responseRecordProxy := SportMonksMatchDetailsHelpers.ConvertUnproxiedRecordToSportMonksMatchDetailPluralResponseRecordProxy(e.Record)
		err := SportMonksMatchDetailsHelpers.UpsertMatchDetailsRecordsFromMatchDetailPluralResponseIfSuccess(app, &responseRecordProxy)
		if err != nil {
			return fmt.Errorf("UpsertMatchDetailsRecordsFromMatchDetailPluralResponseIfSuccess error in OnMatchDetailsPluralResponsesRecordAfterUpdateSuccess: %w", err)
		}
		return e.Next()
	})

	app.Cron().MustAdd("sportmonks_match_details_by_date_range", "* * * * *", func() {
		err := SportMonksMatchDetailsHelpers.CreateMatchDetailsByDateRangeRequestRecordForYesterdayThroughTomorrow(app)
		if err != nil {
			log.Println(err)
		}
	})

	app.Cron().MustAdd("sportmonks_standings_requests", "* * * * *", func() {
		err := SportMonksStandingsHelpers.CreateSportMonksStandingsRequestRecord(app)
		if err != nil {
			log.Println(err)
		}
	})

}