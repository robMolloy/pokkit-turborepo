package SportMonksFixturesHelpers

import (
	"database/sql"
	"errors"
	"fmt"
	"strconv"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/types"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func UpsertSportMonksFixtureByFixtureId(app pbCore.App, fixture SportMonksApi.Fixture) error {
	fixtureId := strconv.Itoa(fixture.ID)

	collection, err := app.FindCollectionByNameOrId(SportMonksFixturesCollectionName)
	if err != nil {
		return fmt.Errorf("app.FindCollectionByNameOrId in UpsertSportMonksFixtureByFixtureId (collectionName: %q): %w", SportMonksFixturesCollectionName, err)
	}

	record, err := app.FindFirstRecordByData(collection, "fixture_id", fixtureId)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return fmt.Errorf("app.FindFirstRecordByData error in UpsertSportMonksFixtureByFixtureId (fixtureId: %q): %w", fixtureId, err)
		}
		record = pbCore.NewRecord(collection)
	}
	fixtureRecordProxy := ConvertUnproxiedRecordToSportMonksFixtureRecordProxy(record)

	fixtureRecordProxy.SetFixtureId(fixtureId)
	fixtureRecordProxy.SetLeagueId(strconv.Itoa(fixture.LeagueID))
	fixtureRecordProxy.SetSeasonId(strconv.Itoa(fixture.SeasonID))
	fixtureRecordProxy.SetFixtureName(fixture.Name)
	fixtureRecordProxy.SetResultInfo(fixture.ResultInfo)
	if fixture.StartingAt != "" {
		startingAt, err := types.ParseDateTime(fixture.StartingAt)
		if err != nil {
			return fmt.Errorf("types.ParseDateTime error in UpsertSportMonksFixtureByFixtureId (%q): %w", fixture.StartingAt, err)
		}
		fixtureRecordProxy.SetStartingAt(startingAt)
	}

	if err := app.Save(&fixtureRecordProxy); err != nil {
		return fmt.Errorf("app.Save: %w", err)
	}
	return nil
}
