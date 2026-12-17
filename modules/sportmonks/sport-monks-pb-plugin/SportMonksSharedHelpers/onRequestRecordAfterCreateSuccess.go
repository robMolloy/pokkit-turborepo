package SportMonksSharedHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

// RunPendingToCompletedSportMonksApiResponseFlow saves a pending response linked to the request,
// calls fetch with apiToken, then updates the response to success or failed with raw_data.
// API failures are recorded on the response record; only persistence errors are returned.
func RunPendingToCompletedSportMonksApiResponseFlow(
	app pbCore.App,
	responseRecord SportMonksApiResponseRecordProxy,
	requestRecordId string,
	apiToken string,
	fetch func(apiToken string) (any, error),
) error {
	responseRecord.SetStatus(ResponseStatusPending)
	responseRecord.SetRequestRelationId(requestRecordId)
	if err := app.Save(responseRecord); err != nil {
		return fmt.Errorf("save pending response: %w", err)
	}

	rawData, err := fetch(apiToken)
	if err != nil {
		responseRecord.SetStatus(ResponseStatusFailed)
		responseRecord.SetRawData(err.Error())
	} else {
		responseRecord.SetStatus(ResponseStatusSuccess)
		responseRecord.SetRawData(rawData)
	}

	if err := app.Save(responseRecord); err != nil {
		return fmt.Errorf("save completed response: %w", err)
	}

	return nil
}

// BindOnSportMonksRequestRecordAfterCreateSuccess wires the request-create → API → response flow.
func BindOnSportMonksRequestRecordAfterCreateSuccess(
	app pbCore.App,
	requestsCollectionNameOrId string,
	contextLabel string,
	getSportMonksApiToken func() (string, error),
	createResponseRecordProxy func(app pbCore.App) (SportMonksApiResponseRecordProxy, error),
	fetch func(apiToken string, requestRecord *pbCore.Record) (any, error),
) {
	app.OnRecordAfterCreateSuccess(requestsCollectionNameOrId).BindFunc(func(e *pbCore.RecordEvent) error {
		apiToken, err := getSportMonksApiToken()
		if err != nil {
			return fmt.Errorf("getSportMonksApiToken error in %s: %w", contextLabel, err)
		}

		responseRecord, err := createResponseRecordProxy(app)
		if err != nil {
			return fmt.Errorf("createResponseRecordProxy error in %s: %w", contextLabel, err)
		}

		err = RunPendingToCompletedSportMonksApiResponseFlow(
			app,
			responseRecord,
			e.Record.Id,
			apiToken,
			func(token string) (any, error) {
				return fetch(token, e.Record)
			},
		)
		if err != nil {
			return fmt.Errorf("%s: %w", contextLabel, err)
		}

		return e.Next()
	})
}