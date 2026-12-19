package SportMonksMatchDetailsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func UpsertMatchDetailsRecordsFromMatchDetailsByDateRangeResponseIfSuccess(
	app pbCore.App,
	matchDetailsByDateRangeResponseRecordProxy *SportMonksMatchDetailsByDateRangeResponseRecordProxy,
) error {
	if matchDetailsByDateRangeResponseRecordProxy.Status() != "success" {
		return nil
	}
	rawData := matchDetailsByDateRangeResponseRecordProxy.RawData()
	matchDetailsByDateRangeResponse, err := SportMonksApi.ConvertJsonToMatchDetailsByDateRangeResponse(rawData)
	if err != nil {
		return fmt.Errorf("ConvertJsonToMatchDetailsByDateRangeResponse error in UpsertMatchDetailsRecordsFromMatchDetailsByDateRangeResponseIfSuccess: %w", err)
	}

	for _, detail := range matchDetailsByDateRangeResponse.Data {
		scoreString, err := SportMonksApi.GetFinalScoreFromScores(detail.Scores)
		if err != nil {
			return fmt.Errorf("GetFinalScoreFromScores error in UpsertMatchDetailsRecordsFromMatchDetailsByDateRangeResponseIfSuccess (fixtureId: %d): %w", detail.ID, err)
		}

		if err := UpsertSportMonksMatchDetailsByFixtureId(app, detail, scoreString); err != nil {
			return fmt.Errorf("UpsertSportMonksMatchDetailsByFixtureId error in UpsertMatchDetailsRecordsFromMatchDetailsByDateRangeResponseIfSuccess (fixtureId: %d): %w", detail.ID, err)
		}
	}

	return nil
}