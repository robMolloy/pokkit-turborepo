package SportMonksFixturesHelpers

import (
	"fmt"
	"strconv"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func FetchFixturesResponseFromRequestRecord(app pbCore.App, fixturesBySeasonIdRequestRecordProxy *SportMonksFixturesBySeasonIdRequestRecordProxy, apiToken string) error {
	fixturesResponseRecordProxy, err := CreateSportMonksFixturesBySeasonIdResponseRecordProxy(app)
	if err != nil {
		return fmt.Errorf("CreateSportMonksFixturesBySeasonIdResponseRecordProxy error in createAndSaveFixturesBySeasonIdResponseRecord: %w", err)
	}

	fixturesResponseRecordProxy.SetStatus("pending")
	fixturesResponseRecordProxy.SetRequestRelationId(fixturesBySeasonIdRequestRecordProxy.Id)
	err = app.Save(fixturesResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in createAndSaveFixturesBySeasonIdResponseRecord: %w", err)
	}

	fixtures, err := SportMonksApi.FetchFixturesBySeasonId(apiToken, strconv.Itoa(fixturesBySeasonIdRequestRecordProxy.SportmonksSeasonId()))
	if err != nil {
		fixturesResponseRecordProxy.SetRawData(err.Error())
		fixturesResponseRecordProxy.SetStatus("failed")
	} else {
		fixturesResponseRecordProxy.SetRawData(fixtures)
		fixturesResponseRecordProxy.SetStatus("success")
	}

	err = app.Save(fixturesResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in createAndSaveFixturesBySeasonIdResponseRecord: %w", err)
	}

	return nil
}
