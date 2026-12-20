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

	homeTeamId := ""
	awayTeamId := ""
	for _, participant := range detail.Participants {
		if participant.Meta.Location == "home" {
			homeTeamId = strconv.Itoa(participant.ID)
		}
		if participant.Meta.Location == "away" {
			awayTeamId = strconv.Itoa(participant.ID)
		}
	}

	homeScore := 0
	awayScore := 0
	for _, score := range detail.Scores {
		if score.Description == "CURRENT" && score.Score.Participant == "home" {
			homeScore = score.Score.Goals
		}
		if score.Description == "CURRENT" && score.Score.Participant == "away" {
			awayScore = score.Score.Goals
		}
	}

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
	matchDetailsRecordProxy.SetHomeTeamScore(homeScore)
	matchDetailsRecordProxy.SetAwayTeamScore(awayScore)
	matchDetailsRecordProxy.SetPlayStatus(SportMonksApi.PlayStatusFromStateID(detail.StateID))
	matchDetailsRecordProxy.SetMatchTime(SportMonksApi.MatchTimeFromPeriods(detail.Periods))

	homeTeamParticipantID, _ := strconv.Atoi(homeTeamId)
	awayTeamParticipantID, _ := strconv.Atoi(awayTeamId)
	matchDetailsRecordProxy.SetHomeTeamGoals(SportMonksApi.TeamGoalsFromEvents(detail.Events, homeTeamParticipantID))
	matchDetailsRecordProxy.SetAwayTeamGoals(SportMonksApi.TeamGoalsFromEvents(detail.Events, awayTeamParticipantID))

	if err := app.Save(&matchDetailsRecordProxy); err != nil {
		return fmt.Errorf("app.Save: %w", err)
	}
	return nil
}
