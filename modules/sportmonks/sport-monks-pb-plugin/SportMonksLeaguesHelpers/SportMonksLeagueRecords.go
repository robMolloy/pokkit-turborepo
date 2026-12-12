package SportMonksLeaguesHelpers

import (
	"fmt"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
)

func GetAllSportMonksLeagueRecords(app core.App) ([]*core.Record, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksLeaguesCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId error in getAllSportMonksLeagueRecords: %w", err)
	}

	records, err := app.FindAllRecords(collection)
	if err != nil {
		return nil, fmt.Errorf("app.FindAllRecords error in getAllSportMonksLeagueRecords: %w", err)
	}

	return records, nil
}

func TruncateSportMonksLeaguesCollection(app core.App) error {
	records, err := GetAllSportMonksLeagueRecords(app)
	if err != nil {
		return fmt.Errorf("GetAllSportMonksLeagueRecords error in TruncateSportMonksLeaguesCollection: %w", err)
	}

	for _, record := range records {
		err := app.Delete(record)
		if err != nil {
			return fmt.Errorf("app.DeleteRecord error in TruncateSportMonksLeaguesCollection: %w", err)
		}
	}

	return nil
}
