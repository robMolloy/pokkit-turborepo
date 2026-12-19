package SportMonksMatchDetailsHelpers

import (
	"database/sql"
	"errors"
	"fmt"
	"strconv"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func UpsertSportMonksMatchDetailsByFixtureId(app pbCore.App, detail SportMonksApi.MatchDetail) error {
	fixtureId := strconv.Itoa(detail.ID)

	homeScore, err := SportMonksApi.GetCurrentHomeTeamScoreFromScores(detail.Scores)
	if err != nil {
		return fmt.Errorf("GetCurrentHomeTeamScoreFromScores in UpsertSportMonksMatchDetailsByFixtureId (fixtureId: %q): %w", fixtureId, err)
	}

	awayScore, err := SportMonksApi.GetCurrentAwayTeamScoreFromScores(detail.Scores)
	if err != nil {
		return fmt.Errorf("GetCurrentAwayTeamScoreFromScores in UpsertSportMonksMatchDetailsByFixtureId (fixtureId: %q): %w", fixtureId, err)
	}

	scoreString := fmt.Sprintf("%d - %d", homeScore.Score.Goals, awayScore.Score.Goals)
	homeTeamId := strconv.FormatInt(homeScore.ParticipantID, 10)
	awayTeamId := strconv.FormatInt(awayScore.ParticipantID, 10)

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