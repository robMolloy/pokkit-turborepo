package SportMonksSeasonsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

// FetchSeasonsInSubscriptionAndPersistResponseForRequestRecord runs the seasons fetch flow for a
// seasons request record: it creates a linked response record in pending state, calls the SportMonks
// seasons-in-subscription API, then updates and saves that response record with success or failure.
func FetchSeasonsInSubscriptionAndPersistResponseForRequestRecord(app pbCore.App, seasonsRequestRecordProxy *SportMonksSeasonsRequestRecordProxy, apiToken string) error {
	seasonsResponseRecordProxy, err := CreateSportMonksSeasonsResponseRecordProxy(app)
	if err != nil {
		return fmt.Errorf("CreateSportMonksSeasonsResponseRecordProxy error in FetchSeasonsInSubscriptionAndPersistResponseForRequestRecord: %w", err)
	}

	seasonsResponseRecordProxy.SetStatus("pending")
	seasonsResponseRecordProxy.SetRequestRelationId(seasonsRequestRecordProxy.Id)
	err = app.Save(seasonsResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in FetchSeasonsInSubscriptionAndPersistResponseForRequestRecord: %w", err)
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
		return fmt.Errorf("save error in FetchSeasonsInSubscriptionAndPersistResponseForRequestRecord: %w", err)
	}

	return nil
}