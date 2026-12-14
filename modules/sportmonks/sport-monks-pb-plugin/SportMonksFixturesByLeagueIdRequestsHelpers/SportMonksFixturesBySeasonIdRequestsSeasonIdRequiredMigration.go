package SportMonksFixturesBySeasonIdRequestsHelpers

import (
	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

func setSportMonksSeasonIdRequired(collection *core.Collection, required bool) error {
	field := collection.Fields.GetByName("sportmonks_seasonId")
	if field == nil {
		return nil
	}

	textField, ok := field.(*core.TextField)
	if !ok {
		return nil
	}

	textField.Required = required
	return nil
}

func RegisterSportMonksFixturesBySeasonIdRequestsSeasonIdRequiredMigration() {
	m.Register(func(app core.App) error {
		collection, err := app.FindCollectionByNameOrId(SportMonksFixturesBySeasonIdRequestsCollectionId)
		if err != nil {
			return err
		}

		if err := setSportMonksSeasonIdRequired(collection, true); err != nil {
			return err
		}

		return app.Save(collection)
	}, func(app core.App) error {
		collection, err := app.FindCollectionByNameOrId(SportMonksFixturesBySeasonIdRequestsCollectionId)
		if err != nil {
			return err
		}

		if err := setSportMonksSeasonIdRequired(collection, false); err != nil {
			return err
		}

		return app.Save(collection)
	})
}