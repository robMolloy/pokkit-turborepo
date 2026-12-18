package SportMonksSeasonsHelpers

import (
	"fmt"
	"strconv"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func CreateSeasonRecordsFromSeasonsResponseIfSuccess(app pbCore.App, seasonsResponseRecordProxy *SportMonksSeasonsResponseRecordProxy) error {
	if seasonsResponseRecordProxy.Status() != "success" {
		return nil
	}
	rawData := seasonsResponseRecordProxy.RawData()
	seasonsResponse, err := SportMonksApi.ConvertJsonToSeasonsResponse(rawData)
	if err != nil {
		return fmt.Errorf("convertJsonToSeasonsResponse error in CreateSeasonRecordsFromSeasonsResponseIfSuccess: %w", err)
	}

	for _, season := range seasonsResponse.Data {
		seasonRecordProxy, err := CreateSportMonksSeasonRecordProxy(app)
		if err != nil {
			return fmt.Errorf("CreateSportMonksSeasonRecordProxy error in CreateSeasonRecordsFromSeasonsResponseIfSuccess: %w", err)
		}
		seasonRecordProxy.SetSeasonId(strconv.Itoa(season.ID))
		seasonRecordProxy.SetSeasonName(season.Name)
		seasonRecordProxy.SetLeagueId(strconv.Itoa(season.LeagueID))
		app.Save(seasonRecordProxy)
	}

	return nil
}