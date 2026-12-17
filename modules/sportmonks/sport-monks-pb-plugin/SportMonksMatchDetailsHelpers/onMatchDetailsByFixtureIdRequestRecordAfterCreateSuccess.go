package SportMonksMatchDetailsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func HandleSportMonksMatchDetailsByFixtureIdRequestRecordAfterCreate(
	app pbCore.App,
	apiToken string,
	requestRecord SportMonksMatchDetailsByFixtureIdRequestRecordProxy,
) error {
	responseRecord, err := CreateSportMonksMatchDetailsByFixtureIdResponseRecordProxy(app)
	if err != nil {
		return fmt.Errorf("CreateSportMonksMatchDetailsByFixtureIdResponseRecordProxy: %w", err)
	}

	responseRecord.SetStatus("pending")
	responseRecord.SetRequestRelationId(requestRecord.Id)
	if err := app.Save(responseRecord); err != nil {
		return fmt.Errorf("save pending match details response: %w", err)
	}

	matchDetails, err := SportMonksApi.FetchMatchDetailsByFixtureId(apiToken, requestRecord.SportmonksFixtureId())
	if err != nil {
		responseRecord.SetStatus("failed")
		responseRecord.SetRawData(err.Error())
	} else {
		responseRecord.SetStatus("success")
		responseRecord.SetRawData(matchDetails)
	}

	if err := app.Save(responseRecord); err != nil {
		return fmt.Errorf("save completed match details response: %w", err)
	}

	return nil
}

func BindOnSportMonksMatchDetailsByFixtureIdRequestRecordAfterCreateSuccess(
	app pbCore.App,
	getSportMonksApiToken func() (string, error),
) {
	app.OnRecordAfterCreateSuccess(SportMonksMatchDetailsByFixtureIdRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnMatchDetailsByFixtureIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		requestRecord := ConvertUnproxiedRecordToSportMonksMatchDetailsByFixtureIdRequestRecordProxy(e.Record)
		if err := HandleSportMonksMatchDetailsByFixtureIdRequestRecordAfterCreate(app, apiToken, requestRecord); err != nil {
			return fmt.Errorf("HandleSportMonksMatchDetailsByFixtureIdRequestRecordAfterCreate error in OnMatchDetailsByFixtureIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		return e.Next()
	})
}