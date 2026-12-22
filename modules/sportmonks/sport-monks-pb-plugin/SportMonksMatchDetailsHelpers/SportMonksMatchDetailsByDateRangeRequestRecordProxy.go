package SportMonksMatchDetailsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/types"
)

var _ pbCore.RecordProxy = (*SportMonksMatchDetailsByDateRangeRequestRecordProxy)(nil)

type SportMonksMatchDetailsByDateRangeRequestRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksMatchDetailsByDateRangeRequestRecordProxy) StartingAt() types.DateTime {
	return a.GetDateTime("starting_at")
}

func (a *SportMonksMatchDetailsByDateRangeRequestRecordProxy) SetStartingAt(startingAt types.DateTime) {
	a.Set("starting_at", startingAt)
}

func (a *SportMonksMatchDetailsByDateRangeRequestRecordProxy) EndingAt() types.DateTime {
	return a.GetDateTime("ending_at")
}

func (a *SportMonksMatchDetailsByDateRangeRequestRecordProxy) SetEndingAt(endingAt types.DateTime) {
	a.Set("ending_at", endingAt)
}

func (a *SportMonksMatchDetailsByDateRangeRequestRecordProxy) LeagueId() string {
	return a.GetString("sportmonks_league_id")
}

func (a *SportMonksMatchDetailsByDateRangeRequestRecordProxy) SetLeagueId(leagueId string) {
	a.Set("sportmonks_league_id", leagueId)
}

func CreateSportMonksMatchDetailsByDateRangeRequestRecordProxy(app pbCore.App) (*SportMonksMatchDetailsByDateRangeRequestRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsByDateRangeRequestsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksMatchDetailsByDateRangeRequestsCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksMatchDetailsByDateRangeRequestRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksMatchDetailsByDateRangeRequestRecordProxy(unproxiedRecord *pbCore.Record) SportMonksMatchDetailsByDateRangeRequestRecordProxy {
	proxy := &SportMonksMatchDetailsByDateRangeRequestRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksMatchDetailsByDateRangeRequestRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksMatchDetailsByDateRangeRequestRecordProxy {
	proxies := []SportMonksMatchDetailsByDateRangeRequestRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksMatchDetailsByDateRangeRequestRecordProxy(unproxiedRecord))
	}
	return proxies
}