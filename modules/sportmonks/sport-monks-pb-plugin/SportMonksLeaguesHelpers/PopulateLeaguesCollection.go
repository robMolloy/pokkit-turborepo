package SportMonksLeaguesHelpers

import (
	"fmt"
	"strconv"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func PopulateLeaguesCollection(app pbCore.App, apiToken string) error {
	err := TruncateSportMonksLeaguesCollection(app)
	if err != nil {
		return fmt.Errorf("TruncateSportMonksLeagueRecords error in PopulateLeaguesCollection: %w", err)
	}

	resp, err := SportMonksApi.FetchLeaguesInSubscription(apiToken)
	if err != nil {
		return fmt.Errorf("request failed: %w", err)
	}

	for _, league := range resp.Data {
		record, err := CreateSportMonksLeagueRecordProxy(app)
		if err != nil {
			return fmt.Errorf("CreateSportMonksLeagueRecordProxy error in PopulateLeaguesCollection: %w", err)
		}
		record.SetLeagueId(strconv.Itoa(league.ID))
		record.SetLeagueName(league.Name)
		record.SetLeagueImageUrl(league.ImagePath)
		record.SetRawData(league)

		err = app.Save(record)
		if err != nil {
			return fmt.Errorf("Save error in PopulateLeaguesCollection: %w", err)
		}
	}

	return nil
}
