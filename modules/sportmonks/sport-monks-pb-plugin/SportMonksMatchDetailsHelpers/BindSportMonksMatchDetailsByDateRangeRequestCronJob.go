package SportMonksMatchDetailsHelpers

import (
	"log/slog"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

const SportMonksMatchDetailsByDateRangeRequestCronJobId = "sportmonks_match_details_by_date_range_request"

// BindSportMonksMatchDetailsByDateRangeRequestCronJob registers a cron job that creates a
// sportmonks_match_details_by_date_range_requests record once per minute.
func BindSportMonksMatchDetailsByDateRangeRequestCronJob(app pbCore.App) {
	app.Cron().MustAdd(SportMonksMatchDetailsByDateRangeRequestCronJobId, "* * * * *", func() {
		if err := CreateMatchDetailsByDateRangeRequestRecordForYesterdayThroughTomorrow(app); err != nil {
			app.Logger().Error(
				"CreateMatchDetailsByDateRangeRequestRecordForYesterdayThroughTomorrow error in SportMonksMatchDetailsByDateRangeRequestCronJob",
				slog.String("error", err.Error()),
			)
		}
	})
}