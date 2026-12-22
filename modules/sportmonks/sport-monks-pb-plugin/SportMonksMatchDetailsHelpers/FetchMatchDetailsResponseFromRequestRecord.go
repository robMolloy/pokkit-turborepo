package SportMonksMatchDetailsHelpers

import (
	"fmt"
	"strconv"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func FetchMatchDetailsResponseFromRequestRecord(app pbCore.App, matchDetailsByFixtureIdRequestRecordProxy *SportMonksMatchDetailsByFixtureIdRequestRecordProxy, apiToken string) error {
	matchDetailsResponseRecordProxy, err := CreateSportMonksMatchDetailSingularResponseRecordProxy(app)
	if err != nil {
		return fmt.Errorf("CreateSportMonksMatchDetailSingularResponseRecordProxy error in createAndSaveMatchDetailSingularResponseRecord: %w", err)
	}

	matchDetailsResponseRecordProxy.SetStatus("pending")
	matchDetailsResponseRecordProxy.SetRequestRelationId(matchDetailsByFixtureIdRequestRecordProxy.Id)
	err = app.Save(matchDetailsResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in createAndSaveMatchDetailSingularResponseRecord: %w", err)
	}

	matchDetailsResp, err := SportMonksApi.FetchMatchDetailsByFixtureId(apiToken, strconv.Itoa(matchDetailsByFixtureIdRequestRecordProxy.SportmonksFixtureId()))
	if err != nil {
		matchDetailsResponseRecordProxy.SetRawData(err.Error())
		matchDetailsResponseRecordProxy.SetStatus("failed")
	} else {
		matchDetailsResponseRecordProxy.SetRawData(matchDetailsResp.Raw)
		matchDetailsResponseRecordProxy.SetStatus("success")
	}

	err = app.Save(matchDetailsResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in createAndSaveMatchDetailSingularResponseRecord: %w", err)
	}

	return nil
}
