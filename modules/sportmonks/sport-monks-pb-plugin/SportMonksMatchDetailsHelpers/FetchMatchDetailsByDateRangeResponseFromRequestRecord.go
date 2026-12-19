package SportMonksMatchDetailsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func FetchMatchDetailsByDateRangeResponseFromRequestRecord(app pbCore.App, matchDetailsByDateRangeRequestRecordProxy *SportMonksMatchDetailsByDateRangeRequestRecordProxy, apiToken string) error {
	matchDetailsResponseRecordProxy, err := CreateSportMonksMatchDetailsByDateRangeResponseRecordProxy(app)
	if err != nil {
		return fmt.Errorf("CreateSportMonksMatchDetailsByDateRangeResponseRecordProxy error in FetchMatchDetailsByDateRangeResponseFromRequestRecord: %w", err)
	}

	matchDetailsResponseRecordProxy.SetStatus("pending")
	matchDetailsResponseRecordProxy.SetRequestRelationId(matchDetailsByDateRangeRequestRecordProxy.Id)
	err = app.Save(matchDetailsResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in FetchMatchDetailsByDateRangeResponseFromRequestRecord: %w", err)
	}

	startDate := matchDetailsByDateRangeRequestRecordProxy.StartingAtForAPI()
	endDate := matchDetailsByDateRangeRequestRecordProxy.EndingAtForAPI()

	matchDetailsResp, err := SportMonksApi.FetchMatchDetailsByDateRange(apiToken, startDate, endDate)
	if err != nil {
		matchDetailsResponseRecordProxy.SetRawData(err.Error())
		matchDetailsResponseRecordProxy.SetStatus("failed")
	} else {
		matchDetailsResponseRecordProxy.SetRawData(matchDetailsResp.Raw)
		matchDetailsResponseRecordProxy.SetStatus("success")
	}

	err = app.Save(matchDetailsResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in FetchMatchDetailsByDateRangeResponseFromRequestRecord: %w", err)
	}

	return nil
}