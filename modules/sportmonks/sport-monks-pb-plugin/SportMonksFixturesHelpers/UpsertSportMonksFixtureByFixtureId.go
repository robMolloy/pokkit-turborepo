package SportMonksFixturesHelpers

import (
	"database/sql"
	"errors"
	"fmt"
	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func UpsertSportMonksFixtureByFixtureId(app pbCore.App, fixture SportMonksApi.Fixture) error {
	fixtureId := fixture.ID

	collection, err := app.FindCollectionByNameOrId(SportMonksFixturesCollectionName)
	if err != nil {
		return fmt.Errorf("app.FindCollectionByNameOrId in UpsertSportMonksFixtureByFixtureId (collectionName: %q): %w", SportMonksFixturesCollectionName, err)
	}

	record, err := app.FindFirstRecordByData(collection, "sportmonks_fixture_id", fixtureId)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return fmt.Errorf("app.FindFirstRecordByData error in UpsertSportMonksFixtureByFixtureId (fixtureId: %d): %w", fixtureId, err)
		}
		record = pbCore.NewRecord(collection)
	}
	fixtureRecordProxy := ConvertUnproxiedRecordToSportMonksFixtureRecordProxy(record)

	fixtureRecordProxy.SetFixtureId(fixtureId)
	fixtureRecordProxy.SetLeagueId(fixture.LeagueID)
	fixtureRecordProxy.SetSeasonId(fixture.SeasonID)
	fixtureRecordProxy.SetFixtureName(fixture.Name)
	fixtureRecordProxy.SetResultInfo(fixture.ResultInfo)
	if err := fixtureRecordProxy.SetStartingAtByTimestamp(fixture.StartingAt); err != nil {
		return fmt.Errorf("SetStartingAtByTimestamp in UpsertSportMonksFixtureByFixtureId: %w", err)
	}

	if err := app.Save(&fixtureRecordProxy); err != nil {
		return fmt.Errorf("app.Save: %w", err)
	}
	return nil
}
