package SportMonksStandingsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksSeasonsHelpers"
)

func CreateSportMonksStandingsRequestRecordForEachSeasonRecord(app pbCore.App) error {
	seasonRecords, err := SportMonksSeasonsHelpers.GetAllSportMonksSeasonRecords(app)
	if err != nil {
		return fmt.Errorf("GetAllSportMonksSeasonRecords error in CreateSportMonksStandingsRequestRecordForAllSeasons: %w", err)
	}

	for _, seasonRecord := range seasonRecords {
		seasonRecordProxy := SportMonksSeasonsHelpers.ConvertUnproxiedRecordToSportMonksSeasonRecordProxy(seasonRecord)

		requestRecordProxy, err := CreateSportMonksStandingsRequestRecordProxy(app)
		if err != nil {
			return fmt.Errorf("CreateSportMonksStandingsRequestRecordProxy error in CreateSportMonksStandingsRequestRecordForAllSeasons: %w", err)
		}
		requestRecordProxy.SetSportmonksSeasonId(seasonRecordProxy.SeasonId())

		if err := app.Save(requestRecordProxy); err != nil {
			return fmt.Errorf("save error in CreateSportMonksStandingsRequestRecordForAllSeasons: %w", err)
		}
	}

	return nil
}
