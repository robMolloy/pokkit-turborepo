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

	leagueIdStr := matchDetailsByDateRangeRequestRecordProxy.LeagueId()
	if leagueIdStr == "" {
		return fmt.Errorf("missing league_id in FetchMatchDetailsByDateRangeResponseFromRequestRecord (requestId: %q)", matchDetailsByDateRangeRequestRecordProxy.Id)
	}
	leagueID, err := strconv.Atoi(leagueIdStr)
	if err != nil {
		return fmt.Errorf("strconv.Atoi league_id in FetchMatchDetailsByDateRangeResponseFromRequestRecord (leagueId: %q): %w", leagueIdStr, err)
	}

	matchDetailsResp, err := SportMonksApi.FetchMatchDetailsByDateRangeAndLeague(apiToken, startDate, endDate, leagueID)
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