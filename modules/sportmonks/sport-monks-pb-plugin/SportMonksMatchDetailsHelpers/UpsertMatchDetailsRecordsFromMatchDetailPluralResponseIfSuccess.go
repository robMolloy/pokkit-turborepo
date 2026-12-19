package SportMonksMatchDetailsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func UpsertMatchDetailsRecordsFromMatchDetailPluralResponseIfSuccess(app pbCore.App, matchDetailsResponseRecordProxy *SportMonksMatchDetailPluralResponseRecordProxy) error {
	if matchDetailsResponseRecordProxy.Status() != "success" {
		return nil
	}
	rawData := matchDetailsResponseRecordProxy.RawData()
	matchDetailsByDateRangeResponse, err := SportMonksApi.ConvertJsonToMatchDetailsByDateRangeResponse(rawData)
	if err != nil {
		return fmt.Errorf("ConvertJsonToMatchDetailsByDateRangeResponse error in UpsertMatchDetailsRecordsFromMatchDetailPluralResponseIfSuccess: %w", err)
	}

	for _, detail := range matchDetailsByDateRangeResponse.Data {
		scoreString, err := SportMonksApi.GetFinalScoreFromScores(detail.Scores)
		if err != nil {
			return fmt.Errorf("GetFinalScoreFromScores error in UpsertMatchDetailsRecordsFromMatchDetailPluralResponseIfSuccess (fixtureId %d): %w", detail.ID, err)
		}

		if err := UpsertSportMonksMatchDetailsByFixtureId(app, detail, scoreString); err != nil {
			return fmt.Errorf("UpsertSportMonksMatchDetailsByFixtureId error in UpsertMatchDetailsRecordsFromMatchDetailPluralResponseIfSuccess (fixtureId %d): %w", detail.ID, err)
		}
	}

	return nil
}