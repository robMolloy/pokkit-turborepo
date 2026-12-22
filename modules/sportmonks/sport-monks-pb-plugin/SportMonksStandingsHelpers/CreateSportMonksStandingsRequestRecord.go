package SportMonksStandingsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

func CreateSportMonksStandingsRequestRecord(app pbCore.App) error {
	requestRecordProxy, err := CreateSportMonksStandingsRequestRecordProxy(app)
	if err != nil {
		return fmt.Errorf("CreateSportMonksStandingsRequestRecordProxy error in CreateSportMonksStandingsRequestRecord: %w", err)
	}

	if err := app.Save(requestRecordProxy); err != nil {
		return fmt.Errorf("save error in CreateSportMonksStandingsRequestRecord: %w", err)
	}

	return nil
}