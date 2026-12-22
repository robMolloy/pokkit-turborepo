package SportMonksStandingsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func UpsertStandingRecordsFromStandingsResponseIfSuccess(app pbCore.App, standingsResponseRecordProxy *SportMonksStandingsResponseRecordProxy) error {
	if standingsResponseRecordProxy.Status() != "success" {
		return nil
	}
	rawData := standingsResponseRecordProxy.RawData()
	standingsResponse, err := SportMonksApi.ConvertJsonToStandingsResponse(rawData)
	if err != nil {
		return fmt.Errorf("ConvertJsonToStandingsResponse error in UpsertStandingRecordsFromStandingsResponseIfSuccess: %w", err)
	}

	for _, standing := range standingsResponse.Data {
		if err := UpsertSportMonksStandingBySeasonIdAndParticipantId(app, standing); err != nil {
			return fmt.Errorf("UpsertSportMonksStandingBySeasonIdAndParticipantId error in UpsertStandingRecordsFromStandingsResponseIfSuccess: %w", err)
		}
	}

	return nil
}