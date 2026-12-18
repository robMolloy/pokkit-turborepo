package SportMonksMatchDetailsHelpers

import (
	"fmt"
	"strconv"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func CreateMatchDetailsRecordFromMatchDetailsResponseIfSuccess(app pbCore.App, matchDetailsResponseRecordProxy *SportMonksMatchDetailsByFixtureIdResponseRecordProxy) error {
	if matchDetailsResponseRecordProxy.Status() != "success" {
		return nil
	}
	rawData := matchDetailsResponseRecordProxy.RawData()
	matchDetailsResponse, err := SportMonksApi.ConvertJsonToMatchDetailsResponse(rawData)
	if err != nil {
		return fmt.Errorf("ConvertJsonToMatchDetailsResponse error in CreateMatchDetailsRecordFromMatchDetailsResponseIfSuccess: %w", err)
	}

	scoreString, err := SportMonksApi.GetFinalScoreFromScores(matchDetailsResponse.Data.Scores)
	if err != nil {
		return fmt.Errorf("GetFinalScoreFromScores error in CreateMatchDetailsRecordFromMatchDetailsResponseIfSuccess: %w", err)
	}

	detail := matchDetailsResponse.Data
	fixtureId := strconv.Itoa(detail.ID)

	matchDetailsRecordProxy, err := FindMatchDetailsRecordByFixtureId(app, fixtureId)
	if err != nil {
		return fmt.Errorf("FindMatchDetailsRecordByFixtureId error in CreateMatchDetailsRecordFromMatchDetailsResponseIfSuccess: %w", err)
	}
	if matchDetailsRecordProxy == nil {
		created, err := CreateSportMonksMatchDetailsRecordProxy(app)
		if err != nil {
			return fmt.Errorf("CreateSportMonksMatchDetailsRecordProxy error in CreateMatchDetailsRecordFromMatchDetailsResponseIfSuccess: %w", err)
		}
		matchDetailsRecordProxy = created
	}

	matchDetailsRecordProxy.SetLeagueId(strconv.Itoa(detail.LeagueID))
	matchDetailsRecordProxy.SetSeasonId(strconv.Itoa(detail.SeasonID))
	matchDetailsRecordProxy.SetFixtureId(fixtureId)
	matchDetailsRecordProxy.SetScore(scoreString)
	if err := app.Save(matchDetailsRecordProxy); err != nil {
		return fmt.Errorf("save error in CreateMatchDetailsRecordFromMatchDetailsResponseIfSuccess: %w", err)
	}

	return nil
}