package SportMonksStandingsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func FetchStandingsResponseFromRequestRecord(app pbCore.App, standingsRequestRecordProxy *SportMonksStandingsRequestRecordProxy, apiToken string) error {
	standingsResponseRecordProxy, err := CreateSportMonksStandingsResponseRecordProxy(app)
	if err != nil {
		return fmt.Errorf("CreateSportMonksStandingsResponseRecordProxy error in FetchStandingsResponseFromRequestRecord: %w", err)
	}

	standingsResponseRecordProxy.SetStatus("pending")
	standingsResponseRecordProxy.SetRequestRelationId(standingsRequestRecordProxy.Id)
	err = app.Save(standingsResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in FetchStandingsResponseFromRequestRecord: %w", err)
	}

	standings, err := SportMonksApi.FetchStandingsBySeasonId(apiToken, standingsRequestRecordProxy.SportmonksSeasonId())
	if err != nil {
		standingsResponseRecordProxy.SetRawData(err.Error())
		standingsResponseRecordProxy.SetStatus("failed")
	} else {
		standingsResponseRecordProxy.SetRawData(standings.Raw)
		standingsResponseRecordProxy.SetStatus("success")
	}

	err = app.Save(standingsResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in FetchStandingsResponseFromRequestRecord: %w", err)
	}

	return nil
}