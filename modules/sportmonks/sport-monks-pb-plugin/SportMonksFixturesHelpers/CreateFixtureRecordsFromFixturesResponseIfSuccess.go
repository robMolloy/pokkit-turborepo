package SportMonksFixturesHelpers

import (
	"fmt"
	"strconv"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/types"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func CreateFixtureRecordsFromFixturesResponseIfSuccess(app pbCore.App, fixturesResponseRecordProxy *SportMonksFixturesBySeasonIdResponseRecordProxy) error {
	if fixturesResponseRecordProxy.Status() != "success" {
		return nil
	}
	rawData := fixturesResponseRecordProxy.RawData()
	fixturesResponse, err := SportMonksApi.ConvertJsonToFixturesResponse(rawData)
	if err != nil {
		return fmt.Errorf("convertJsonToFixturesResponse error in CreateFixtureRecordsFromFixturesResponseIfSuccess: %w", err)
	}

	for _, fixture := range fixturesResponse.Data {
		fixtureId := strconv.Itoa(fixture.ID)
		fixtureRecordProxy, err := GetOrCreateSportMonksFixtureRecordProxyByFixtureId(app, fixtureId)
		if err != nil {
			return fmt.Errorf("GetOrCreateSportMonksFixtureRecordProxyByFixtureId error in CreateFixtureRecordsFromFixturesResponseIfSuccess: %w", err)
		}
		fixtureRecordProxy.SetFixtureId(fixtureId)
		fixtureRecordProxy.SetLeagueId(strconv.Itoa(fixture.LeagueID))
		fixtureRecordProxy.SetSeasonId(strconv.Itoa(fixture.SeasonID))
		fixtureRecordProxy.SetFixtureName(fixture.Name)
		fixtureRecordProxy.SetResultInfo(fixture.ResultInfo)
		if fixture.StartingAt != "" {
			startingAt, err := types.ParseDateTime(fixture.StartingAt)
			if err != nil {
				return fmt.Errorf("types.ParseDateTime(%q) error in CreateFixtureRecordsFromFixturesResponseIfSuccess: %w", fixture.StartingAt, err)
			}
			fixtureRecordProxy.SetStartingAt(startingAt)
		}
		if err := app.Save(fixtureRecordProxy); err != nil {
			return fmt.Errorf("save error in CreateFixtureRecordsFromFixturesResponseIfSuccess: %w", err)
		}
	}

	return nil
}