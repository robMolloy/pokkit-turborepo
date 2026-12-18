package SportMonksMatchDetailsHelpers

import (
	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

func RemoveCronJobIdFromSportMonksMatchDetailsWatcherRequestsCollection(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsWatcherRequestsCollectionId)
	if err != nil {
		return err
	}

	if collection.Fields.GetByName("cronJobId") == nil {
		return nil
	}

	collection.Fields.RemoveByName("cronJobId")
	return app.Save(collection)
}

func RestoreCronJobIdOnSportMonksMatchDetailsWatcherRequestsCollection(app core.App) error {
	return nil
}

func RegisterRemoveCronJobIdFromSportMonksMatchDetailsWatcherRequestsCollectionMigration() {
	m.Register(RemoveCronJobIdFromSportMonksMatchDetailsWatcherRequestsCollection, RestoreCronJobIdOnSportMonksMatchDetailsWatcherRequestsCollection)
}