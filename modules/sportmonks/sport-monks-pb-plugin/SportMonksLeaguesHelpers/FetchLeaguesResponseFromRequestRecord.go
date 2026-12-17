package SportMonksLeaguesHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func FetchLeaguesResponseFromRequestRecord(app pbCore.App, leaguesRequestRecordProxy *SportMonksLeaguesRequestRecordProxy, apiToken string) error {
	leaguesResponseRecordProxy, err := CreateSportMonksLeaguesResponseRecordProxy(app)
	if err != nil {
		return fmt.Errorf("CreateSportMonksLeaguesResponseRecordProxy error in createAndSaveLeaguesResponseRecord: %w", err)
	}

	leaguesResponseRecordProxy.SetStatus("pending")
	leaguesResponseRecordProxy.SetRequestRelationId(leaguesRequestRecordProxy.Id)
	err = app.Save(leaguesResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in createAndSaveLeaguesResponseRecord: %w", err)
	}

	leagues, err := SportMonksApi.FetchLeaguesInSubscription(apiToken)
	if err != nil {
		leaguesResponseRecordProxy.SetRawData(err.Error())
		leaguesResponseRecordProxy.SetStatus("failed")
	} else {
		leaguesResponseRecordProxy.SetRawData(leagues)
		leaguesResponseRecordProxy.SetStatus("success")
	}

	err = app.Save(leaguesResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in createAndSaveLeaguesResponseRecord: %w", err)
	}

	return nil
}
