package SportMonksMatchDetailsHelpers

import (
	"fmt"
	"time"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/types"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksLeaguesHelpers"
)

func CreateMatchDetailsByDateRangeRequestRecordForYesterdayThroughTomorrow(app pbCore.App) error {
	leagueRecords, err := SportMonksLeaguesHelpers.GetAllSportMonksLeagueRecords(app)
	if err != nil {
		return fmt.Errorf("GetAllSportMonksLeagueRecords error in CreateMatchDetailsByDateRangeRequestRecordForYesterdayThroughTomorrow: %w", err)
	}

	now := time.Now().UTC()
	todayStart := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, time.UTC)
	yesterdayStart := todayStart.AddDate(0, 0, -1)
	tomorrow := todayStart.AddDate(0, 0, 1)
	tomorrowEnd := time.Date(tomorrow.Year(), tomorrow.Month(), tomorrow.Day(), 23, 59, 59, 999000000, time.UTC)

	startingAt, err := types.ParseDateTime(yesterdayStart)
	if err != nil {
		return fmt.Errorf("types.ParseDateTime starting_at in CreateMatchDetailsByDateRangeRequestRecordForYesterdayThroughTomorrow: %w", err)
	}
	endingAt, err := types.ParseDateTime(tomorrowEnd)
	if err != nil {
		return fmt.Errorf("types.ParseDateTime ending_at in CreateMatchDetailsByDateRangeRequestRecordForYesterdayThroughTomorrow: %w", err)
	}

	for _, leagueRecord := range leagueRecords {
		leagueProxy := SportMonksLeaguesHelpers.ConvertUnproxiedRecordToSportMonksLeagueRecordProxy(leagueRecord)

		requestRecordProxy, err := CreateSportMonksMatchDetailsByDateRangeRequestRecordProxy(app)
		if err != nil {
			return fmt.Errorf("CreateSportMonksMatchDetailsByDateRangeRequestRecordProxy error in CreateMatchDetailsByDateRangeRequestRecordForYesterdayThroughTomorrow: %w", err)
		}

		requestRecordProxy.SetStartingAt(startingAt)
		requestRecordProxy.SetEndingAt(endingAt)
		requestRecordProxy.SetLeagueId(leagueProxy.LeagueId())

		if err := app.Save(requestRecordProxy); err != nil {
			return fmt.Errorf("save error in CreateMatchDetailsByDateRangeRequestRecordForYesterdayThroughTomorrow (leagueId: %d): %w", leagueProxy.LeagueId(), err)
		}
	}

	return nil
}