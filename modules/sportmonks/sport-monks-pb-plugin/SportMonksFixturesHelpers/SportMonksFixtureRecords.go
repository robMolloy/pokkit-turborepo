package SportMonksFixturesHelpers

import (
	"database/sql"
	"errors"
	"fmt"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
)

func GetOrCreateSportMonksFixtureRecordProxyByFixtureId(app core.App, fixtureId string) (*SportMonksFixtureRecordProxy, error) {
	existingRecord, err := app.FindFirstRecordByData(SportMonksFixturesCollectionName, "fixture_id", fixtureId)
	if err == nil {
		proxy := &SportMonksFixtureRecordProxy{}
		proxy.SetProxyRecord(existingRecord)
		return proxy, nil
	}
	if !errors.Is(err, sql.ErrNoRows) {
		return nil, fmt.Errorf(
			"app.FindFirstRecordByData(%q, \"fixture_id\", %q): %w",
			SportMonksFixturesCollectionName,
			fixtureId,
			err,
		)
	}

	return CreateSportMonksFixtureRecordProxy(app)
}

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
