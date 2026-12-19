package SportMonksMatchDetailsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func UpsertMatchDetailsRecordFromMatchDetailsResponseIfSuccess(app pbCore.App, matchDetailsResponseRecordProxy *SportMonksMatchDetailsByFixtureIdResponseRecordProxy) error {
	if matchDetailsResponseRecordProxy.Status() != "success" {
		return nil
	}
	rawData := matchDetailsResponseRecordProxy.RawData()
	matchDetailsResponse, err := SportMonksApi.ConvertJsonToMatchDetailsResponse(rawData)
	if err != nil {
		return fmt.Errorf("ConvertJsonToMatchDetailsResponse error in UpsertMatchDetailsRecordFromMatchDetailsResponseIfSuccess: %w", err)
	}

	scoreString, err := SportMonksApi.GetFinalScoreFromScores(matchDetailsResponse.Data.Scores)
	if err != nil {
		return fmt.Errorf("GetFinalScoreFromScores error in UpsertMatchDetailsRecordFromMatchDetailsResponseIfSuccess: %w", err)
	}

	if err := UpsertSportMonksMatchDetailsByFixtureId(app, matchDetailsResponse.Data, scoreString); err != nil {
		return fmt.Errorf("UpsertSportMonksMatchDetailsByFixtureId error in UpsertMatchDetailsRecordFromMatchDetailsResponseIfSuccess: %w", err)
	}

	return nil
}