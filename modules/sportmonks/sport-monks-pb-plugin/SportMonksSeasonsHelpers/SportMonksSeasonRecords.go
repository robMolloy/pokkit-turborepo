package SportMonksSeasonsHelpers

import (
	"fmt"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
)

func GetAllSportMonksSeasonRecords(app core.App) ([]*core.Record, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksSeasonsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId error in GetAllSportMonksSeasonRecords: %w", err)
	}

	records, err := app.FindAllRecords(collection)
	if err != nil {
		return nil, fmt.Errorf("app.FindAllRecords error in GetAllSportMonksSeasonRecords: %w", err)
	}

	return records, nil
}
