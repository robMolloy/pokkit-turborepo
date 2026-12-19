package SportMonksMatchDetailsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func FetchAndUpsertMatchDetailsByFixtureId(app pbCore.App, fixtureId string, apiToken string) error {
	matchDetailsResp, err := SportMonksApi.FetchMatchDetailsByFixtureId(apiToken, fixtureId)
	if err != nil {
		return fmt.Errorf("FetchMatchDetailsByFixtureId error in FetchAndUpsertMatchDetailsByFixtureId: %w", err)
	}

	if err := UpsertSportMonksMatchDetailsByFixtureId(app, matchDetailsResp.Typed.Data); err != nil {
		return fmt.Errorf("UpsertSportMonksMatchDetailsByFixtureId error in FetchAndUpsertMatchDetailsByFixtureId: %w", err)
	}

	return nil
}