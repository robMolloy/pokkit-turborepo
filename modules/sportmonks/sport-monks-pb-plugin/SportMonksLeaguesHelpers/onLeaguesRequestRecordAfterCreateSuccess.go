package SportMonksLeaguesHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func HandleSportMonksLeaguesRequestRecordAfterCreate(
	app pbCore.App,
	apiToken string,
	requestRecord SportMonksLeaguesRequestRecordProxy,
) error {
	responseRecord, err := CreateSportMonksLeaguesResponseRecordProxy(app)
	if err != nil {
		return fmt.Errorf("CreateSportMonksLeaguesResponseRecordProxy: %w", err)
	}

	responseRecord.SetStatus("pending")
	responseRecord.SetRequestRelationId(requestRecord.Id)
	if err := app.Save(responseRecord); err != nil {
		return fmt.Errorf("save pending leagues response: %w", err)
	}

	leagues, err := SportMonksApi.FetchLeaguesInSubscription(apiToken)
	if err != nil {
		responseRecord.SetRawData(err.Error())
		responseRecord.SetStatus("failed")
	} else {
		responseRecord.SetRawData(leagues)
		responseRecord.SetStatus("success")
	}

	if err := app.Save(responseRecord); err != nil {
		return fmt.Errorf("save completed leagues response: %w", err)
	}

	return nil
}

func BindOnSportMonksLeaguesRequestRecordAfterCreateSuccess(
	app pbCore.App,
	getSportMonksApiToken func() (string, error),
) {
	app.OnRecordAfterCreateSuccess(SportMonksLeaguesRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnLeaguesRequestsRecordAfterCreateSuccess: %w", err)
		}

		requestRecord := ConvertUnproxiedRecordToSportMonksLeaguesRequestRecordProxy(e.Record)
		if err := HandleSportMonksLeaguesRequestRecordAfterCreate(app, apiToken, requestRecord); err != nil {
			return fmt.Errorf("HandleSportMonksLeaguesRequestRecordAfterCreate error in OnLeaguesRequestsRecordAfterCreateSuccess: %w", err)
		}

		return e.Next()
	})
}