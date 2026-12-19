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

	existingRecord, err := app.FindFirstRecordByData(SportMonksFixturesCollectionName, "fixture_id", fixtureId)
	if err != nil && !errors.Is(err, sql.ErrNoRows) {
		return fmt.Errorf(
			"app.FindFirstRecordByData(%q, \"fixture_id\", %q): %w",
			SportMonksFixturesCollectionName,
			fixtureId,
			err,
		)
	}

	var fixtureRecordProxy *SportMonksFixtureRecordProxy
	if errors.Is(err, sql.ErrNoRows) {
		fixtureRecordProxy, err = CreateSportMonksFixtureRecordProxy(app)
		if err != nil {
			return fmt.Errorf("CreateSportMonksFixtureRecordProxy: %w", err)
		}
	} else {
		fixtureRecordProxy = &SportMonksFixtureRecordProxy{}
		fixtureRecordProxy.SetProxyRecord(existingRecord)
	}

	fixtureRecordProxy.SetFixtureId(fixtureId)
	fixtureRecordProxy.SetLeagueId(strconv.Itoa(fixture.LeagueID))
	fixtureRecordProxy.SetSeasonId(strconv.Itoa(fixture.SeasonID))
	fixtureRecordProxy.SetFixtureName(fixture.Name)
	fixtureRecordProxy.SetResultInfo(fixture.ResultInfo)
	if fixture.StartingAt != "" {
		startingAt, err := types.ParseDateTime(fixture.StartingAt)
		if err != nil {
			return fmt.Errorf("types.ParseDateTime(%q): %w", fixture.StartingAt, err)
		}
		fixtureRecordProxy.SetStartingAt(startingAt)
	}

	if err := app.Save(fixtureRecordProxy); err != nil {
		return fmt.Errorf("app.Save: %w", err)
	}

	return nil
}