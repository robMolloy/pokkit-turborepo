package SportMonksFixturesHelpers

import (
	"fmt"
	"strconv"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/types"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func UpsertSportMonksFixtureByFixtureId(app pbCore.App, fixture SportMonksApi.Fixture) error {
	fixtureId := strconv.Itoa(fixture.ID)
	fixtureRecordProxy, err := GetOrCreateSportMonksFixtureRecordProxyByFixtureId(app, fixtureId)
	if err != nil {
		return fmt.Errorf("GetOrCreateSportMonksFixtureRecordProxyByFixtureId: %w", err)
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