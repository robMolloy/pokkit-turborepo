package SportMonksMatchDetailsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

func CreateMatchDetailsWatcherRecordFromWatcherRequestRecord(app pbCore.App, watcherRequestRecordProxy *SportMonksMatchDetailsWatcherRequestByFixtureIdRecordProxy) error {
	watcherRecordProxy, err := CreateSportMonksMatchDetailsWatcherByFixtureIdRecordProxy(app)
	if err != nil {
		return fmt.Errorf("CreateSportMonksMatchDetailsWatcherByFixtureIdRecordProxy error in CreateMatchDetailsWatcherRecordFromWatcherRequestRecord: %w", err)
	}

	watcherRecordProxy.SetStatus("pending")
	watcherRecordProxy.SetSportmonksFixtureId(watcherRequestRecordProxy.SportmonksFixtureId())
	watcherRecordProxy.SetRequestRelationId(watcherRequestRecordProxy.Id)
	err = app.Save(watcherRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in CreateMatchDetailsWatcherRecordFromWatcherRequestRecord: %w", err)
	}

	return nil
}