package SportMonksMatchDetailsHelpers

import (
	"database/sql"
	"errors"
	"fmt"
	"strconv"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func UpsertSportMonksMatchDetailsByFixtureId(app pbCore.App, detail SportMonksApi.MatchDetail, scoreString string) error {
	fixtureId := strconv.Itoa(detail.ID)

	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsCollectionName)
	if err != nil {
		return fmt.Errorf("app.FindCollectionByNameOrId in UpsertSportMonksMatchDetailsByFixtureId (collectionName: %q): %w", SportMonksMatchDetailsCollectionName, err)
	}

	record, err := app.FindFirstRecordByData(collection, "fixture_id", fixtureId)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return fmt.Errorf("app.FindFirstRecordByData error in UpsertSportMonksMatchDetailsByFixtureId (fixtureId: %q): %w", fixtureId, err)
		}
		record = pbCore.NewRecord(collection)
	}
	matchDetailsRecordProxy := ConvertUnproxiedRecordToSportMonksMatchDetailsRecordProxy(record)

	homeTeamId, awayTeamId, err := SportMonksApi.GetHomeAndAwayTeamIdsFromScores(detail.Scores)
	if err != nil {
		return fmt.Errorf("GetHomeAndAwayTeamIdsFromScores in UpsertSportMonksMatchDetailsByFixtureId (fixtureId: %q): %w", fixtureId, err)
	}

	matchDetailsRecordProxy.SetLeagueId(strconv.Itoa(detail.LeagueID))
	matchDetailsRecordProxy.SetSeasonId(strconv.Itoa(detail.SeasonID))
	matchDetailsRecordProxy.SetFixtureId(fixtureId)
	matchDetailsRecordProxy.SetHomeTeamId(homeTeamId)
	matchDetailsRecordProxy.SetAwayTeamId(awayTeamId)
	matchDetailsRecordProxy.SetScore(scoreString)

	if err := app.Save(&matchDetailsRecordProxy); err != nil {
		return fmt.Errorf("app.Save: %w", err)
	}
	return nil
}