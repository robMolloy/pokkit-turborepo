package SportMonksMatchDetailsHelpers

import (
	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

const legacySportMonksMatchDetailsWatcherByFixtureIdCollectionName = "sportmonks_match_details_watcher_requests_by_fixture_id"

func UpgradeSportMonksMatchDetailsWatcherByFixtureIdCollection(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsWatcherByFixtureIdCollectionId)
	if err != nil {
		collection, err = app.FindCollectionByNameOrId(legacySportMonksMatchDetailsWatcherByFixtureIdCollectionName)
		if err != nil {
			return err
		}
	}

	collection.Name = SportMonksMatchDetailsWatcherByFixtureIdCollectionName

	if collection.Fields.GetByName("requestRelationId") == nil {
		collection.Fields.Add(&core.RelationField{
			Name:         "requestRelationId",
			Required:     true,
			CollectionId: SportMonksMatchDetailsWatcherRequestsCollectionId,
		})
	}

	return app.Save(collection)
}

func DowngradeSportMonksMatchDetailsWatcherByFixtureIdCollection(app core.App) error {
	return nil
}

func RegisterUpgradeSportMonksMatchDetailsWatcherByFixtureIdCollectionMigration() {
	m.Register(UpgradeSportMonksMatchDetailsWatcherByFixtureIdCollection, DowngradeSportMonksMatchDetailsWatcherByFixtureIdCollection)
}