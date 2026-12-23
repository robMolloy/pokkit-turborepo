package SportMonksMatchDetailsHelpers

import (
	"database/sql"
	"errors"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

const sportMonksMatchDetailsWatcherByFixtureIdCollectionId = "pbc_1167727914"
const sportMonksMatchDetailsWatcherRequestsByFixtureIdCollectionId = "pbc_1167727913"

func deleteCollectionByIdIfExists(app core.App, collectionId string) error {
	collection, err := app.FindCollectionByNameOrId(collectionId)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil
		}
		return err
	}

	return app.Delete(collection)
}

func RemoveSportMonksMatchDetailsWatcherCollections(app core.App) error {
	// Delete watcher collection first (relation field points at watcher requests).
	if err := deleteCollectionByIdIfExists(app, sportMonksMatchDetailsWatcherByFixtureIdCollectionId); err != nil {
		return err
	}
	return deleteCollectionByIdIfExists(app, sportMonksMatchDetailsWatcherRequestsByFixtureIdCollectionId)
}

func noopRemoveSportMonksMatchDetailsWatcherCollections(_ core.App) error {
	return nil
}

func RegisterMigrationH8_RemoveSportMonksMatchDetailsWatcherCollections() {
	m.Register(RemoveSportMonksMatchDetailsWatcherCollections, noopRemoveSportMonksMatchDetailsWatcherCollections)
}