package SportMonksMatchDetailsHelpers

import (
	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

const legacySportMonksMatchDetailsByFixtureIdResponsesCollectionName = "sportmonks_match_details_by_fixture_id_responses"

func RenameSportMonksMatchDetailSingularResponsesCollection(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailSingularResponsesCollectionId)
	if err != nil {
		return err
	}

	if collection.Name == SportMonksMatchDetailSingularResponsesCollectionName {
		return nil
	}

	if collection.Name != legacySportMonksMatchDetailsByFixtureIdResponsesCollectionName {
		return nil
	}

	collection.Name = SportMonksMatchDetailSingularResponsesCollectionName
	return app.Save(collection)
}

func UndoRenameSportMonksMatchDetailSingularResponsesCollection(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailSingularResponsesCollectionId)
	if err != nil {
		return err
	}

	if collection.Name == legacySportMonksMatchDetailsByFixtureIdResponsesCollectionName {
		return nil
	}

	if collection.Name != SportMonksMatchDetailSingularResponsesCollectionName {
		return nil
	}

	collection.Name = legacySportMonksMatchDetailsByFixtureIdResponsesCollectionName
	return app.Save(collection)
}

func RegisterRenameSportMonksMatchDetailSingularResponsesCollectionMigration() {
	m.Register(RenameSportMonksMatchDetailSingularResponsesCollection, UndoRenameSportMonksMatchDetailSingularResponsesCollection)
}