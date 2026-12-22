package SportMonksFixturesHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/types"
)

var _ pbCore.RecordProxy = (*SportMonksFixtureRecordProxy)(nil)

type SportMonksFixtureRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksFixtureRecordProxy) LeagueId() string {
	return a.GetString("sportmonks_league_id")
}

func (a *SportMonksFixtureRecordProxy) SetLeagueId(leagueId string) {
	a.Set("sportmonks_league_id", leagueId)
}

func (a *SportMonksFixtureRecordProxy) SeasonId() string {
	return a.GetString("sportmonks_season_id")
}

func (a *SportMonksFixtureRecordProxy) SetSeasonId(seasonId string) {
	a.Set("sportmonks_season_id", seasonId)
}

func (a *SportMonksFixtureRecordProxy) FixtureId() string {
	return a.GetString("sportmonks_fixture_id")
}

func (a *SportMonksFixtureRecordProxy) SetFixtureId(fixtureId string) {
	a.Set("sportmonks_fixture_id", fixtureId)
}

func (a *SportMonksFixtureRecordProxy) FixtureName() string {
	return a.GetString("fixture_name")
}

func (a *SportMonksFixtureRecordProxy) SetFixtureName(fixtureName string) {
	a.Set("fixture_name", fixtureName)
}

func (a *SportMonksFixtureRecordProxy) ResultInfo() string {
	return a.GetString("result_info")
}

func (a *SportMonksFixtureRecordProxy) SetResultInfo(resultInfo string) {
	a.Set("result_info", resultInfo)
}

func (a *SportMonksFixtureRecordProxy) StartingAt() types.DateTime {
	return a.GetDateTime("starting_at")
}

func (a *SportMonksFixtureRecordProxy) SetStartingAt(startingAt types.DateTime) {
	a.Set("starting_at", startingAt)
}

func (a *SportMonksFixtureRecordProxy) SetStartingAtByTimestamp(timestamp string) error {
	if timestamp == "" {
		return nil
	}
	startingAt, err := types.ParseDateTime(timestamp)
	if err != nil {
		return fmt.Errorf("types.ParseDateTime starting_at (%q): %w", timestamp, err)
	}
	a.SetStartingAt(startingAt)
	return nil
}

func CreateSportMonksFixtureRecordProxy(app pbCore.App) (*SportMonksFixtureRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksFixturesCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksFixturesCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksFixtureRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksFixtureRecordProxy(unproxiedRecord *pbCore.Record) SportMonksFixtureRecordProxy {
	proxy := &SportMonksFixtureRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksFixtureRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksFixtureRecordProxy {
	proxies := []SportMonksFixtureRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksFixtureRecordProxy(unproxiedRecord))
	}
	return proxies
}
