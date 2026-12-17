package SportMonksMatchDetailsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func FetchMatchDetailsResponseFromRequestRecord(app pbCore.App, matchDetailsByFixtureIdRequestRecordProxy *SportMonksMatchDetailsByFixtureIdRequestRecordProxy, apiToken string) error {
	matchDetailsResponseRecordProxy, err := CreateSportMonksMatchDetailsByFixtureIdResponseRecordProxy(app)
	if err != nil {
		return fmt.Errorf("CreateSportMonksMatchDetailsByFixtureIdResponseRecordProxy error in createAndSaveMatchDetailsByFixtureIdResponseRecord: %w", err)
	}

	matchDetailsResponseRecordProxy.SetStatus("pending")
	matchDetailsResponseRecordProxy.SetRequestRelationId(matchDetailsByFixtureIdRequestRecordProxy.Id)
	err = app.Save(matchDetailsResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in createAndSaveMatchDetailsByFixtureIdResponseRecord: %w", err)
	}

	matchDetailsResp, err := SportMonksApi.FetchMatchDetailsByFixtureId(apiToken, matchDetailsByFixtureIdRequestRecordProxy.SportmonksFixtureId())
	if err != nil {
		matchDetailsResponseRecordProxy.SetRawData(err.Error())
		matchDetailsResponseRecordProxy.SetStatus("failed")
	} else {
		matchDetailsResponseRecordProxy.SetRawData(matchDetailsResp.Raw)
		matchDetailsResponseRecordProxy.SetStatus("success")
	}

	err = app.Save(matchDetailsResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in createAndSaveMatchDetailsByFixtureIdResponseRecord: %w", err)
	}

	return nil
}
