package SportMonksLeaguesHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func UpsertLeagueRecordsFromLeaguesResponseIfSuccess(app pbCore.App, leaguesResponseRecordProxy *SportMonksLeaguesResponseRecordProxy) error {
	if leaguesResponseRecordProxy.Status() != "success" {
		return nil
	}
	rawData := leaguesResponseRecordProxy.RawData()
	leaguesResponse, err := SportMonksApi.ConvertJsonToLeaguesResponse(rawData)
	if err != nil {
		return fmt.Errorf("convertJsonToLeaguesResponse error in UpsertLeagueRecordsFromLeaguesResponseIfSuccess: %w", err)
	}

	for _, league := range leaguesResponse.Data {
		if err := UpsertSportMonksLeagueByLeagueId(app, league); err != nil {
			return fmt.Errorf("UpsertSportMonksLeagueByLeagueId error in UpsertLeagueRecordsFromLeaguesResponseIfSuccess: %w", err)
		}
	}

	return nil
}