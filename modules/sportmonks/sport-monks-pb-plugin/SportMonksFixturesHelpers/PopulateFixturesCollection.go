package SportMonksFixturesHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksLeaguesHelpers"
)

func PopulateFixturesCollection(app pbCore.App, apiToken string) error {
	err := TruncateSportMonksFixturesCollection(app)
	if err != nil {
		return fmt.Errorf("TruncateSportMonksFixturesCollection error in PopulateFixturesCollection: %w", err)
	}

	leagueRecords, err := SportMonksLeaguesHelpers.GetAllSportMonksLeagueRecords(app)
	if err != nil {
		return fmt.Errorf("GetAllSportMonksLeagueRecords error in PopulateFixturesCollection: %w", err)
	}

	fmt.Println(leagueRecords)
	// for _, leagueRecord := range leagueRecords {
	// 	leagueId := leagueRecord.GetString("leagueId")
	// 	fixtures, err := SportMonksApi.FetchFixtures(apiToken, )
	// 	if err != nil {
	// 		return fmt.Errorf("FetchFixtures error in PopulateFixturesCollection: %w", err)
	// 	}
	// }

	return nil
}
