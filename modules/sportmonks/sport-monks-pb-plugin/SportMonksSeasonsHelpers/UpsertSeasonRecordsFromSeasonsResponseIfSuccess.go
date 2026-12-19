package SportMonksSeasonsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func UpsertSeasonRecordsFromSeasonsResponseIfSuccess(app pbCore.App, seasonsResponseRecordProxy *SportMonksSeasonsResponseRecordProxy) error {
	if seasonsResponseRecordProxy.Status() != "success" {
		return nil
	}
	rawData := seasonsResponseRecordProxy.RawData()
	seasonsResponse, err := SportMonksApi.ConvertJsonToSeasonsResponse(rawData)
	if err != nil {
		return fmt.Errorf("convertJsonToSeasonsResponse error in UpsertSeasonRecordsFromSeasonsResponseIfSuccess: %w", err)
	}

	for _, season := range seasonsResponse.Data {
		if err := UpsertSportMonksSeasonBySeasonId(app, season); err != nil {
			return fmt.Errorf("UpsertSportMonksSeasonBySeasonId error in UpsertSeasonRecordsFromSeasonsResponseIfSuccess: %w", err)
		}
	}

	return nil
}