package SportMonksFixturesHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func UpsertFixtureRecordsFromFixturesResponseIfSuccess(app pbCore.App, fixturesResponseRecordProxy *SportMonksFixturesBySeasonIdResponseRecordProxy) error {
	if fixturesResponseRecordProxy.Status() != "success" {
		return nil
	}
	rawData := fixturesResponseRecordProxy.RawData()
	fixturesResponse, err := SportMonksApi.ConvertJsonToFixturesResponse(rawData)
	if err != nil {
		return fmt.Errorf("convertJsonToFixturesResponse error in CreateFixtureRecordsFromFixturesResponseIfSuccess: %w", err)
	}

	for _, fixture := range fixturesResponse.Data {
		if err := UpsertSportMonksFixtureByFixtureId(app, fixture); err != nil {
			return fmt.Errorf("UpsertSportMonksFixtureByFixtureId error in CreateFixtureRecordsFromFixturesResponseIfSuccess: %w", err)
		}
	}

	return nil
}
