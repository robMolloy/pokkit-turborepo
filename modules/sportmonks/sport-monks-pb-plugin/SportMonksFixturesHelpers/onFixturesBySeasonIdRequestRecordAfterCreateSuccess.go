package SportMonksFixturesHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func HandleSportMonksFixturesBySeasonIdRequestRecordAfterCreate(
	app pbCore.App,
	apiToken string,
	requestRecord SportMonksFixturesBySeasonIdRequestRecordProxy,
) error {
	responseRecord, err := CreateSportMonksFixturesBySeasonIdResponseRecordProxy(app)
	if err != nil {
		return fmt.Errorf("CreateSportMonksFixturesBySeasonIdResponseRecordProxy: %w", err)
	}

	responseRecord.SetStatus("pending")
	responseRecord.SetRequestRelationId(requestRecord.Id)
	if err := app.Save(responseRecord); err != nil {
		return fmt.Errorf("save pending fixtures response: %w", err)
	}

	fixtures, err := SportMonksApi.FetchFixturesBySeasonId(apiToken, requestRecord.SportmonksSeasonId())
	if err != nil {
		responseRecord.SetStatus("failed")
		responseRecord.SetRawData(err.Error())
	} else {
		responseRecord.SetStatus("success")
		responseRecord.SetRawData(fixtures)
	}

	if err := app.Save(responseRecord); err != nil {
		return fmt.Errorf("save completed fixtures response: %w", err)
	}

	return nil
}

func BindOnSportMonksFixturesBySeasonIdRequestRecordAfterCreateSuccess(
	app pbCore.App,
	getSportMonksApiToken func() (string, error),
) {
	app.OnRecordAfterCreateSuccess(SportMonksFixturesBySeasonIdRequestsCollectionId).BindFunc(func(e *pbCore.RecordEvent) error {
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in OnFixturesBySeasonIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		requestRecord := ConvertUnproxiedRecordToSportMonksFixturesBySeasonIdRequestRecordProxy(e.Record)
		if err := HandleSportMonksFixturesBySeasonIdRequestRecordAfterCreate(app, apiToken, requestRecord); err != nil {
			return fmt.Errorf("HandleSportMonksFixturesBySeasonIdRequestRecordAfterCreate error in OnFixturesBySeasonIdRequestsRecordAfterCreateSuccess: %w", err)
		}

		return e.Next()
	})
}