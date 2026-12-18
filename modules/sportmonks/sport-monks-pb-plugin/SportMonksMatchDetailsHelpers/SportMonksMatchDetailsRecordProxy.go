package SportMonksMatchDetailsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var _ pbCore.RecordProxy = (*SportMonksMatchDetailsRecordProxy)(nil)

type SportMonksMatchDetailsRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksMatchDetailsRecordProxy) LeagueId() string {
	return a.GetString("league_id")
}

func (a *SportMonksMatchDetailsRecordProxy) SetLeagueId(leagueId string) {
	a.Set("league_id", leagueId)
}

func (a *SportMonksMatchDetailsRecordProxy) SeasonId() string {
	return a.GetString("season_id")
}

func (a *SportMonksMatchDetailsRecordProxy) SetSeasonId(seasonId string) {
	a.Set("season_id", seasonId)
}

func (a *SportMonksMatchDetailsRecordProxy) FixtureId() string {
	return a.GetString("fixture_id")
}

func (a *SportMonksMatchDetailsRecordProxy) SetFixtureId(fixtureId string) {
	a.Set("fixture_id", fixtureId)
}

func (a *SportMonksMatchDetailsRecordProxy) Score() string {
	return a.GetString("score")
}

func (a *SportMonksMatchDetailsRecordProxy) SetScore(score string) {
	a.Set("score", score)
}

func CreateSportMonksMatchDetailsRecordProxy(app pbCore.App) (*SportMonksMatchDetailsRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksMatchDetailsCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksMatchDetailsRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksMatchDetailsRecordProxy(unproxiedRecord *pbCore.Record) SportMonksMatchDetailsRecordProxy {
	proxy := &SportMonksMatchDetailsRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksMatchDetailsRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksMatchDetailsRecordProxy {
	proxies := []SportMonksMatchDetailsRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksMatchDetailsRecordProxy(unproxiedRecord))
	}
	return proxies
}