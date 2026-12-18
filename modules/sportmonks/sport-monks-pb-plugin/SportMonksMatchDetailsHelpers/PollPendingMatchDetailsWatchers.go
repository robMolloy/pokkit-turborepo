package SportMonksMatchDetailsHelpers

import (
	"database/sql"
	"errors"
	"fmt"

	"ganigeorgiev.com/pocketbase/dbx"
	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

const matchDetailsWatcherPollCronJobId = "sportmonksMatchDetailsWatcherPoll"

// RegisterMatchDetailsWatcherPollCron runs every minute, finds pending watchers,
// and triggers a match-details-by-fixture-id fetch for each one.
func RegisterMatchDetailsWatcherPollCron(app pbCore.App) {
	app.Cron().MustAdd(matchDetailsWatcherPollCronJobId, "* * * * *", func() {
		if err := pollPendingMatchDetailsWatchers(app); err != nil {
			app.Logger().Error("pollPendingMatchDetailsWatchers failed", "error", err)
		}
	})
}

func pollPendingMatchDetailsWatchers(app pbCore.App) error {
	records, err := app.FindRecordsByFilter(
		SportMonksMatchDetailsWatcherByFixtureIdCollectionName,
		"status = 'pending'",
		"",
		0,
		0,
	)
	if err != nil {
		return fmt.Errorf("FindRecordsByFilter pending watchers: %w", err)
	}

	if len(records) == 0 {
		return nil
	}

	for _, record := range records {
		watcherProxy := ConvertUnproxiedRecordToSportMonksMatchDetailsWatcherByFixtureIdRecordProxy(record)
		if err := processPendingMatchDetailsWatcher(app, &watcherProxy); err != nil {
			app.Logger().Error(
				"processPendingMatchDetailsWatcher failed",
				"watcherId", watcherProxy.Id,
				"fixtureId", watcherProxy.SportmonksFixtureId(),
				"error", err,
			)
		}
	}

	return nil
}

func processPendingMatchDetailsWatcher(
	app pbCore.App,
	watcherProxy *SportMonksMatchDetailsWatcherByFixtureIdRecordProxy,
) error {
	watcherProxy.SetStatus("running")
	if err := app.Save(watcherProxy); err != nil {
		return fmt.Errorf("save watcher running: %w", err)
	}

	matchDetailsRequestProxy, err := CreateSportMonksMatchDetailsByFixtureIdRequestRecordProxy(app)
	if err != nil {
		return setWatcherFailed(app, watcherProxy, fmt.Errorf("create match details request: %w", err))
	}

	fixtureId := watcherProxy.SportmonksFixtureId()
	matchDetailsRequestProxy.SetSportmonksFixtureId(fixtureId)

	if err := app.Save(matchDetailsRequestProxy); err != nil {
		return setWatcherFailed(app, watcherProxy, fmt.Errorf("save match details request: %w", err))
	}

	// Match details fetch runs synchronously in OnRecordAfterCreateSuccess when the request is saved above.

	responseRecord, err := app.FindFirstRecordByFilter(
		SportMonksMatchDetailsByFixtureIdResponsesCollectionName,
		"requestRelationId={:requestId}",
		dbx.Params{"requestId": matchDetailsRequestProxy.Id},
	)
	if err != nil {
		return setWatcherFailed(app, watcherProxy, fmt.Errorf("find match details response: %w", err))
	}

	responseProxy := ConvertUnproxiedRecordToSportMonksMatchDetailsByFixtureIdResponseRecordProxy(responseRecord)
	if responseProxy.Status() == "failed" {
		return setWatcherFailed(app, watcherProxy, fmt.Errorf("match details fetch failed"))
	}

	if err := CreateMatchDetailsRecordFromMatchDetailsResponseIfSuccess(app, &responseProxy); err != nil {
		return setWatcherFailed(app, watcherProxy, fmt.Errorf("upsert match details: %w", err))
	}

	watcherProxy.SetStatus("pending")
	if err := app.Save(watcherProxy); err != nil {
		return fmt.Errorf("save watcher pending: %w", err)
	}

	return nil
}

func setWatcherFailed(app pbCore.App, watcherProxy *SportMonksMatchDetailsWatcherByFixtureIdRecordProxy, cause error) error {
	watcherProxy.SetStatus("failed")
	if saveErr := app.Save(watcherProxy); saveErr != nil {
		return fmt.Errorf("%w (also failed to save watcher failed status: %v)", cause, saveErr)
	}
	return cause
}

// FindMatchDetailsRecordByFixtureId returns the match details row for a fixture, if any.
func FindMatchDetailsRecordByFixtureId(app pbCore.App, fixtureId string) (*SportMonksMatchDetailsRecordProxy, error) {
	record, err := app.FindFirstRecordByFilter(
		SportMonksMatchDetailsCollectionName,
		"fixture_id={:fixtureId}",
		dbx.Params{"fixtureId": fixtureId},
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}
		return nil, err
	}
	proxy := ConvertUnproxiedRecordToSportMonksMatchDetailsRecordProxy(record)
	return &proxy, nil
}