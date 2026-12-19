package SportMonksMatchDetailsHelpers

import (
	"fmt"
	"time"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/types"
)

// MatchDetailsByDateRangeRequestWindow returns UTC instants for the start of yesterday
// and the end of tomorrow, relative to now.
func MatchDetailsByDateRangeRequestWindow(now time.Time) (time.Time, time.Time) {
	utcNow := now.UTC()
	today := time.Date(utcNow.Year(), utcNow.Month(), utcNow.Day(), 0, 0, 0, 0, time.UTC)
	yesterdayStart := today.AddDate(0, 0, -1)
	tomorrowEnd := today.AddDate(0, 0, 2).Add(-time.Nanosecond)
	return yesterdayStart, tomorrowEnd
}

func CreateMatchDetailsByDateRangeRequestRecordForYesterdayThroughTomorrow(app pbCore.App) error {
	return CreateMatchDetailsByDateRangeRequestRecordForWindow(app, time.Now())
}

func CreateMatchDetailsByDateRangeRequestRecordForWindow(app pbCore.App, now time.Time) error {
	yesterdayStart, tomorrowEnd := MatchDetailsByDateRangeRequestWindow(now)

	startingAt, err := types.ParseDateTime(yesterdayStart)
	if err != nil {
		return fmt.Errorf("types.ParseDateTime starting_at in CreateMatchDetailsByDateRangeRequestRecordForWindow: %w", err)
	}

	endingAt, err := types.ParseDateTime(tomorrowEnd)
	if err != nil {
		return fmt.Errorf("types.ParseDateTime ending_at in CreateMatchDetailsByDateRangeRequestRecordForWindow: %w", err)
	}

	requestRecordProxy, err := CreateSportMonksMatchDetailsByDateRangeRequestRecordProxy(app)
	if err != nil {
		return fmt.Errorf("CreateSportMonksMatchDetailsByDateRangeRequestRecordProxy in CreateMatchDetailsByDateRangeRequestRecordForWindow: %w", err)
	}

	requestRecordProxy.SetStartingAt(startingAt)
	requestRecordProxy.SetEndingAt(endingAt)

	if err := app.Save(requestRecordProxy); err != nil {
		return fmt.Errorf("save in CreateMatchDetailsByDateRangeRequestRecordForWindow: %w", err)
	}

	return nil
}