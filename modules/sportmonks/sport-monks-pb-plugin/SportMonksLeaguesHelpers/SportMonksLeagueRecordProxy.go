package SportMonksLeaguesHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var _ pbCore.RecordProxy = (*SportMonksLeagueRecordProxy)(nil)

type SportMonksLeagueRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksLeagueRecordProxy) LeagueName() string {
	return a.GetString("leagueName")
}

func (a *SportMonksLeagueRecordProxy) SetLeagueName(leagueName string) {
	a.Set("leagueName", leagueName)
}

func (a *SportMonksLeagueRecordProxy) LeagueId() string {
	return a.GetString("sportmonks_leagueId")
}

func (a *SportMonksLeagueRecordProxy) SetLeagueId(leagueId string) {
	a.Set("sportmonks_leagueId", leagueId)
}

func (a *SportMonksLeagueRecordProxy) LeagueImageUrl() string {
	return a.GetString("leagueImageUrl")
}

func (a *SportMonksLeagueRecordProxy) SetLeagueImageUrl(leagueImageUrl string) {
	a.Set("leagueImageUrl", leagueImageUrl)
}

func (a *SportMonksLeagueRecordProxy) RawData() any {
	return a.Get("raw_data")
}

func (a *SportMonksLeagueRecordProxy) SetRawData(rawData any) {
	a.Set("raw_data", rawData)
}

func CreateSportMonksLeagueRecordProxy(app pbCore.App) (*SportMonksLeagueRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksLeaguesCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksLeaguesCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksLeagueRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksLeagueRecordProxy(unproxiedRecord *pbCore.Record) SportMonksLeagueRecordProxy {
	proxy := &SportMonksLeagueRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksLeagueRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksLeagueRecordProxy {
	proxies := []SportMonksLeagueRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksLeagueRecordProxy(unproxiedRecord))
	}
	return proxies
}