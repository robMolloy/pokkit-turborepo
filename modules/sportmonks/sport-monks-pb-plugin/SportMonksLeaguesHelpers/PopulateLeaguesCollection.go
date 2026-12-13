package SportMonksLeaguesHelpers

import (
	"fmt"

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

	collection, err := app.FindCollectionByNameOrId(SportMonksLeaguesCollectionName)
	if err != nil {
		return fmt.Errorf("FindCollectionByNameOrId error in PopulateLeaguesCollection: %w", err)
	}

	for _, league := range resp.Data {
		record := pbCore.NewRecord(collection)
		record.Set("leagueId", league.ID)
		record.Set("leagueName", league.Name)
		record.Set("leagueImageUrl", league.ImagePath)
		record.Set("raw_data", league)

		err = app.Save(record)
		if err != nil {
			return fmt.Errorf("Save error in PopulateLeaguesCollection: %w", err)
		}
	}

	return nil
}
