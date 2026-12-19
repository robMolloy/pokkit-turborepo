package SportMonksMatchDetailsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func FetchMatchDetailsResponseFromRequestRecord(app pbCore.App, matchDetailsByFixtureIdRequestRecordProxy *SportMonksMatchDetailsByFixtureIdRequestRecordProxy, apiToken string) error {
	matchDetailsResponseRecordProxy, err := CreateSportMonksMatchDetailsResponseRecordProxy(app)
	if err != nil {
		return fmt.Errorf("CreateSportMonksMatchDetailsResponseRecordProxy error in createAndSaveMatchDetailsResponseRecord: %w", err)
	}

	matchDetailsResponseRecordProxy.SetStatus("pending")
	matchDetailsResponseRecordProxy.SetRequestRelationId(matchDetailsByFixtureIdRequestRecordProxy.Id)
	err = app.Save(matchDetailsResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in createAndSaveMatchDetailsResponseRecord: %w", err)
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
		return fmt.Errorf("save error in createAndSaveMatchDetailsResponseRecord: %w", err)
	}

	return nil
}
