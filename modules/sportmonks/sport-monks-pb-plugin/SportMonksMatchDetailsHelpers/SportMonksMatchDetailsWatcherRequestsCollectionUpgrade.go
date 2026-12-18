package SportMonksMatchDetailsHelpers

import (
	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

func UpgradeSportMonksMatchDetailsWatcherRequestsCollection(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsWatcherRequestsCollectionId)
	if err != nil {
		return err
	}

	if collection.Fields.GetByName("status") == nil {
		collection.Fields.Add(&core.SelectField{
			Name:   "status",
			Values: []string{"pending", "running"},
		})
	}

	if collection.Fields.GetByName("cronJobId") == nil {
		collection.Fields.Add(&core.TextField{
			Name: "cronJobId",
		})
	}

	return app.Save(collection)
}

func DowngradeSportMonksMatchDetailsWatcherRequestsCollection(app core.App) error {
	return nil
}

func RegisterUpgradeSportMonksMatchDetailsWatcherRequestsCollectionMigration() {
	m.Register(UpgradeSportMonksMatchDetailsWatcherRequestsCollection, DowngradeSportMonksMatchDetailsWatcherRequestsCollection)
}