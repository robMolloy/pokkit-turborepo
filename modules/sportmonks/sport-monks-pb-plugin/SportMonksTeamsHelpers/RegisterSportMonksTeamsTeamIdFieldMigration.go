package SportMonksTeamsHelpers

import (
	"strings"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

const sportMonksTeamsTeamIdIndexName = "idx_sportmonks_teams_team_id"

func RegisterSportMonksTeamsTeamIdFieldMigration() {
	m.Register(func(app core.App) error {
		collection, err := app.FindCollectionByNameOrId(SportMonksTeamsCollectionId)
		if err != nil {
			return err
		}

		if collection.Fields.GetByName("team_id") == nil {
			collection.Fields.Add(&core.TextField{
				Name: "team_id",
			})
		}

		hasTeamIdIndex := false
		for _, idx := range collection.Indexes {
			if strings.Contains(idx, sportMonksTeamsTeamIdIndexName) || strings.Contains(idx, "`team_id`") {
				hasTeamIdIndex = true
				break
			}
		}
		if !hasTeamIdIndex {
			collection.AddIndex(sportMonksTeamsTeamIdIndexName, true, "team_id", "")
		}

		return app.Save(collection)
	}, func(app core.App) error {
		return nil
	})
}