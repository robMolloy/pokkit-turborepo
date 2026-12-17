package SportMonksSeasonsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func HandleSportMonksSeasonsRequestRecordAfterCreate(
	app pbCore.App,
	apiToken string,
	requestRecord SportMonksSeasonsRequestRecordProxy,
) error {
	responseRecord, err := CreateSportMonksSeasonsResponseRecordProxy(app)
	if err != nil {
		return fmt.Errorf("CreateSportMonksSeasonsResponseRecordProxy: %w", err)
	}

	responseRecord.SetStatus("pending")
	responseRecord.SetRequestRelationId(requestRecord.Id)
	if err := app.Save(responseRecord); err != nil {
		return fmt.Errorf("save pending seasons response: %w", err)
	}

	seasons, err := SportMonksApi.FetchSeasonsInSubscription(apiToken)
	if err != nil {
		responseRecord.SetStatus("failed")
		responseRecord.SetRawData(err.Error())
	} else {
		responseRecord.SetStatus("success")
		responseRecord.SetRawData(seasons)
	}

	if err := app.Save(responseRecord); err != nil {
		return fmt.Errorf("save completed seasons response: %w", err)
	}

	return nil
}

func BindOnSportMonksSeasonsRequestRecordAfterCreateSuccess(
	app pbCore.App,
	getSportMonksApiToken func() (string, error),
) {
	app.OnRecordAfterCreateSuccess(SportMonksSeasonsRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnSeasonsRequestsRecordAfterCreateSuccess: %w", err)
		}

		requestRecord := ConvertUnproxiedRecordToSportMonksSeasonsRequestRecordProxy(e.Record)
		if err := HandleSportMonksSeasonsRequestRecordAfterCreate(app, apiToken, requestRecord); err != nil {
			return fmt.Errorf("HandleSportMonksSeasonsRequestRecordAfterCreate error in OnSeasonsRequestsRecordAfterCreateSuccess: %w", err)
		}

		return e.Next()
	})
}