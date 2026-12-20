package SportMonksMatchDetailsHelpers

import (
	"fmt"
	"strconv"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func FetchMatchDetailsByDateRangeResponseFromRequestRecord(app pbCore.App, matchDetailsByDateRangeRequestRecordProxy *SportMonksMatchDetailsByDateRangeRequestRecordProxy, apiToken string) error {
	matchDetailsResponseRecordProxy, err := CreateSportMonksMatchDetailPluralResponseRecordProxy(app)
	if err != nil {
		return fmt.Errorf("CreateSportMonksMatchDetailPluralResponseRecordProxy error in FetchMatchDetailsByDateRangeResponseFromRequestRecord: %w", err)
	}

	matchDetailsResponseRecordProxy.SetStatus("pending")
	matchDetailsResponseRecordProxy.SetRequestRelationId(matchDetailsByDateRangeRequestRecordProxy.Id)
	err = app.Save(matchDetailsResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in FetchMatchDetailsByDateRangeResponseFromRequestRecord: %w", err)
	}

	startDate := matchDetailsByDateRangeRequestRecordProxy.StartingAt().Time().Format("2006-01-02")
	endDate := matchDetailsByDateRangeRequestRecordProxy.EndingAt().Time().Format("2006-01-02")

	var matchDetailsResp *SportMonksApi.FetchMatchDetailsByDateRangeResp
	leagueIdStr := matchDetailsByDateRangeRequestRecordProxy.LeagueId()
	if leagueIdStr != "" {
		leagueID, parseErr := strconv.Atoi(leagueIdStr)
		if parseErr != nil {
			return fmt.Errorf("strconv.Atoi league_id in FetchMatchDetailsByDateRangeResponseFromRequestRecord (leagueId: %q): %w", leagueIdStr, parseErr)
		}
		matchDetailsResp, err = SportMonksApi.FetchMatchDetailsByDateRangeAndLeague(apiToken, startDate, endDate, leagueID)
	} else {
		matchDetailsResp, err = SportMonksApi.FetchMatchDetailsByDateRange(apiToken, startDate, endDate)
	}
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