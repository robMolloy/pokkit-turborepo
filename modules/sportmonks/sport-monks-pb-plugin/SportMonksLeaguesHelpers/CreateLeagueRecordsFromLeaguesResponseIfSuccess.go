package SportMonksLeaguesHelpers

import (
	"fmt"
	"strconv"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func CreateLeagueRecordsFromLeaguesResponseIfSuccess(app pbCore.App, leaguesResponseRecordProxy *SportMonksLeaguesResponseRecordProxy) error {
	if leaguesResponseRecordProxy.Status() != "success" {
		return nil
	}
	rawData := leaguesResponseRecordProxy.RawData()
	leaguesResponse, err := SportMonksApi.ConvertJsonToLeaguesResponse(rawData)
	if err != nil {
		return fmt.Errorf("convertJsonToLeaguesResponse error in CreateLeagueRecordsFromLeaguesResponseIfSuccess: %w", err)
	}

	for _, league := range leaguesResponse.Data {
		leagueRecordProxy, err := CreateSportMonksLeagueRecordProxy(app)
		if err != nil {
			return fmt.Errorf("CreateSportMonksLeagueRecordProxy error in CreateLeagueRecordsFromLeaguesResponseIfSuccess: %w", err)
		}
		leagueRecordProxy.SetLeagueId(strconv.Itoa(league.ID))
		leagueRecordProxy.SetLeagueName(league.Name)
		leagueRecordProxy.SetLeagueImageUrl(league.ImagePath)
		app.Save(leagueRecordProxy)
	}

	return nil
}