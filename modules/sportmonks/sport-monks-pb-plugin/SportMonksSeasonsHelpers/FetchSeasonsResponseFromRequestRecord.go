package SportMonksSeasonsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func FetchSeasonsResponseFromRequestRecord(app pbCore.App, seasonsRequestRecordProxy *SportMonksSeasonsRequestRecordProxy, apiToken string) error {
	seasonsResponseRecordProxy, err := CreateSportMonksSeasonsResponseRecordProxy(app)
	if err != nil {
		return fmt.Errorf("CreateSportMonksSeasonsResponseRecordProxy error in createAndSaveSeasonsResponseRecord: %w", err)
	}

	seasonsResponseRecordProxy.SetStatus("pending")
	seasonsResponseRecordProxy.SetRequestRelationId(seasonsRequestRecordProxy.Id)
	err = app.Save(seasonsResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in createAndSaveSeasonsResponseRecord: %w", err)
	}

	seasons, err := SportMonksApi.FetchSeasonsInSubscription(apiToken)
	if err != nil {
		seasonsResponseRecordProxy.SetRawData(err.Error())
		seasonsResponseRecordProxy.SetStatus("failed")
	} else {
		seasonsResponseRecordProxy.SetRawData(seasons)
		seasonsResponseRecordProxy.SetStatus("success")
	}

	err = app.Save(seasonsResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in createAndSaveSeasonsResponseRecord: %w", err)
	}

	return nil
}
