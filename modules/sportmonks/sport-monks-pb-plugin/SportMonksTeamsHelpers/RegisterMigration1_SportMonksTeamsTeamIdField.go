package SportMonksTeamsHelpers

import (
	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

func AddSportMonksTeamsTeamIdField(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksTeamsCollectionName)
	if err != nil {
		return err
	}

	if collection.Fields.GetByName("team_id") != nil {
		return nil
	}

	collection.Fields.Add(&core.TextField{
		Name: "team_id",
	})
	collection.AddIndex("idx_teams_team_id", true, "team_id", "")

	return app.Save(collection)
}

func RemoveSportMonksTeamsTeamIdField(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksTeamsCollectionName)
	if err != nil {
		return err
	}

	field := collection.Fields.GetByName("team_id")
	if field == nil {
		return nil
	}

	collection.Fields.RemoveById(field.GetId())
	collection.RemoveIndex("idx_teams_team_id")

	return app.Save(collection)
}

func RegisterSportMonksTeamsTeamIdFieldMigration() {
	m.Register(AddSportMonksTeamsTeamIdField, RemoveSportMonksTeamsTeamIdField)
}