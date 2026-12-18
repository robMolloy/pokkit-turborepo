package SportMonksMatchDetailsHelpers

import (
	"fmt"
	"slices"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

func addSuccessToMatchDetailsWatcherStatus(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsWatcherByFixtureIdCollectionId)
	if err != nil {
		return fmt.Errorf("FindCollectionByNameOrId error in addSuccessToMatchDetailsWatcherStatus: %w", err)
	}

	statusField := collection.Fields.GetByName("status")
	if statusField == nil {
		return fmt.Errorf("status field not found on %q", SportMonksMatchDetailsWatcherByFixtureIdCollectionName)
	}

	selectField, ok := statusField.(*core.SelectField)
	if !ok {
		return fmt.Errorf("status field is not a select field on %q", SportMonksMatchDetailsWatcherByFixtureIdCollectionName)
	}

	if !slices.Contains(selectField.Values, "success") {
		selectField.Values = append(selectField.Values, "success")
	}

	return app.Save(collection)
}

func removeSuccessFromMatchDetailsWatcherStatus(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsWatcherByFixtureIdCollectionId)
	if err != nil {
		return err
	}

	statusField := collection.Fields.GetByName("status")
	if statusField == nil {
		return nil
	}

	selectField, ok := statusField.(*core.SelectField)
	if !ok {
		return nil
	}

	selectField.Values = slices.DeleteFunc(selectField.Values, func(value string) bool {
		return value == "success"
	})

	return app.Save(collection)
}

func RegisterSportMonksMatchDetailsWatcherSuccessStatusMigration() {
	m.Register(addSuccessToMatchDetailsWatcherStatus, removeSuccessFromMatchDetailsWatcherStatus)
}