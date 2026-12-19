package SportMonksMatchDetailsHelpers

import (
	"fmt"

	"ganigeorgiev.com/pocketbase/dbx"
	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

const (
	matchDetailsWatcherDispatcherCronJobId = "sportmonks_match_details_watcher_dispatcher"
	matchDetailsWatcherFetchCronExpr       = "*/1 * * * *"
)

func matchDetailsWatcherFetchCronJobId(watcherRecordId string) string {
	return "sportmonks_match_details_watcher_" + watcherRecordId
}

func RegisterMatchDetailsWatcherCronJobs(app pbCore.App, getSportMonksApiToken func() (string, error)) {
	app.Cron().MustAdd(matchDetailsWatcherDispatcherCronJobId, matchDetailsWatcherFetchCronExpr, func() {
		if err := processPendingMatchDetailsWatchers(app, getSportMonksApiToken); err != nil {
			app.Logger().Error("processPendingMatchDetailsWatchers", "err", err)
		}
	})

	if err := restoreActiveMatchDetailsWatcherCronJobs(app, getSportMonksApiToken); err != nil {
		app.Logger().Error("restoreActiveMatchDetailsWatcherCronJobs", "err", err)
	}
}

func processPendingMatchDetailsWatchers(app pbCore.App, getSportMonksApiToken func() (string, error)) error {
	records, err := app.FindRecordsByFilter(
		SportMonksMatchDetailsWatcherByFixtureIdCollectionName,
		"status = {:status}",
		"",
		0,
		0,
		dbx.Params{"status": "pending"},
	)
	if err != nil {
		return fmt.Errorf("FindRecordsByFilter error in processPendingMatchDetailsWatchers: %w", err)
	}

	for _, record := range records {
		watcherProxy := ConvertUnproxiedRecordToSportMonksMatchDetailsWatcherByFixtureIdRecordProxy(record)
		err := registerMatchDetailsWatcherFetchCronJob(app, watcherProxy.Id, watcherProxy.SportmonksFixtureId(), getSportMonksApiToken)
		if err != nil {
			if saveErr := setMatchDetailsWatcherStatus(app, watcherProxy.Id, "failed"); saveErr != nil {
				app.Logger().Error("setMatchDetailsWatcherStatus failed", "watcherRecordId", watcherProxy.Id, "err", saveErr)
			}
			app.Logger().Error("registerMatchDetailsWatcherFetchCronJob", "watcherRecordId", watcherProxy.Id, "err", err)
			continue
		}

		if err := setMatchDetailsWatcherStatus(app, watcherProxy.Id, "success"); err != nil {
			app.Logger().Error("setMatchDetailsWatcherStatus success", "watcherRecordId", watcherProxy.Id, "err", err)
		}
	}

	return nil
}

func restoreActiveMatchDetailsWatcherCronJobs(app pbCore.App, getSportMonksApiToken func() (string, error)) error {
	records, err := app.FindRecordsByFilter(
		SportMonksMatchDetailsWatcherByFixtureIdCollectionName,
		"status = {:status}",
		"",
		0,
		0,
		dbx.Params{"status": "success"},
	)
	if err != nil {
		return fmt.Errorf("FindRecordsByFilter error in restoreActiveMatchDetailsWatcherCronJobs: %w", err)
	}

	for _, record := range records {
		watcherProxy := ConvertUnproxiedRecordToSportMonksMatchDetailsWatcherByFixtureIdRecordProxy(record)
		if err := registerMatchDetailsWatcherFetchCronJob(app, watcherProxy.Id, watcherProxy.SportmonksFixtureId(), getSportMonksApiToken); err != nil {
			app.Logger().Error("registerMatchDetailsWatcherFetchCronJob on restore", "watcherRecordId", watcherProxy.Id, "err", err)
		}
	}

	return nil
}

func registerMatchDetailsWatcherFetchCronJob(app pbCore.App, watcherRecordId string, fixtureId string, getSportMonksApiToken func() (string, error)) error {
	jobId := matchDetailsWatcherFetchCronJobId(watcherRecordId)
	return app.Cron().Add(jobId, matchDetailsWatcherFetchCronExpr, func() {
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			app.Logger().Error("getSportMonksApiToken in match details watcher cron", "watcherRecordId", watcherRecordId, "err", err)
			return
		}

		if err := FetchAndUpsertMatchDetailsByFixtureId(app, fixtureId, apiToken); err != nil {
			app.Logger().Error("FetchAndUpsertMatchDetailsByFixtureId in match details watcher cron", "fixtureId", fixtureId, "watcherRecordId", watcherRecordId, "err", err)
		}
	})
}

func setMatchDetailsWatcherStatus(app pbCore.App, watcherRecordId string, status string) error {
	record, err := app.FindRecordById(SportMonksMatchDetailsWatcherByFixtureIdCollectionName, watcherRecordId)
	if err != nil {
		return fmt.Errorf("FindRecordById error in setMatchDetailsWatcherStatus: %w", err)
	}

	watcherProxy := ConvertUnproxiedRecordToSportMonksMatchDetailsWatcherByFixtureIdRecordProxy(record)
	watcherProxy.SetStatus(status)
	if err := app.Save(&watcherProxy); err != nil {
		return fmt.Errorf("save error in setMatchDetailsWatcherStatus: %w", err)
	}

	return nil
}