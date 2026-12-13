package SportMonksFixturesHelpers

import (
	"fmt"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
)

func GetAllSportMonksFixtureRecords(app core.App) ([]*core.Record, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksFixturesCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId error in getAllSportMonksFixtureRecords: %w", err)
	}

	records, err := app.FindAllRecords(collection)
	if err != nil {
		return nil, fmt.Errorf("app.FindAllRecords error in getAllSportMonksFixtureRecords: %w", err)
	}

	return records, nil
}

func TruncateSportMonksFixturesCollection(app core.App) error {
	records, err := GetAllSportMonksFixtureRecords(app)
	if err != nil {
		return fmt.Errorf("GetAllSportMonksFixtureRecords error in TruncateSportMonksFixturesCollection: %w", err)
	}

	for _, record := range records {
		err := app.Delete(record)
		if err != nil {
			return fmt.Errorf("app.DeleteRecord error in TruncateSportMonksFixturesCollection: %w", err)
		}
	}

	return nil
}
