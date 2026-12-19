package SportMonksMatchDetailsHelpers

import (
	"strings"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

const sportMonksMatchDetailsFixtureIdIndexName = "idx_sportmonks_match_details_fixture_id"

func RegisterSportMonksMatchDetailsFixtureIdUniqueIndexMigration() {
	m.Register(func(app core.App) error {
		collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsCollectionId)
		if err != nil {
			return err
		}

		hasFixtureIdIndex := false
		for _, idx := range collection.Indexes {
			if strings.Contains(idx, sportMonksMatchDetailsFixtureIdIndexName) || strings.Contains(idx, "`fixture_id`") {
				hasFixtureIdIndex = true
				break
			}
		}
		if !hasFixtureIdIndex {
			collection.AddIndex(sportMonksMatchDetailsFixtureIdIndexName, true, "fixture_id", "")
		}

		return app.Save(collection)
	}, func(app core.App) error {
		return nil
	})
}