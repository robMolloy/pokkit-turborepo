package SportMonksSeasonsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/types"
)

var _ pbCore.RecordProxy = (*SportMonksSeasonRecordProxy)(nil)

type SportMonksSeasonRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksSeasonRecordProxy) SeasonId() string {
	return a.GetString("sportmonks_season_id")
}

func (a *SportMonksSeasonRecordProxy) SetSeasonId(seasonId string) {
	a.Set("sportmonks_season_id", seasonId)
}

func (a *SportMonksSeasonRecordProxy) SeasonName() string {
	return a.GetString("season_name")
}

func (a *SportMonksSeasonRecordProxy) SetSeasonName(seasonName string) {
	a.Set("season_name", seasonName)
}

func (a *SportMonksSeasonRecordProxy) LeagueId() string {
	return a.GetString("sportmonks_league_id")
}

func (a *SportMonksSeasonRecordProxy) SetLeagueId(leagueId string) {
	a.Set("sportmonks_league_id", leagueId)
}

func (a *SportMonksSeasonRecordProxy) StartingAt() types.DateTime {
	return a.GetDateTime("starting_at")
}

func (a *SportMonksSeasonRecordProxy) SetStartingAt(startingAt types.DateTime) {
	a.Set("starting_at", startingAt)
}

func (a *SportMonksSeasonRecordProxy) SetStartingAtByTimestamp(timestamp string) error {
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

func (a *SportMonksSeasonRecordProxy) EndingAt() types.DateTime {
	return a.GetDateTime("ending_at")
}

func (a *SportMonksSeasonRecordProxy) SetEndingAt(endingAt types.DateTime) {
	a.Set("ending_at", endingAt)
}

func (a *SportMonksSeasonRecordProxy) SetEndingAtByTimestamp(timestamp string) error {
	if timestamp == "" {
		return nil
	}
	endingAt, err := types.ParseDateTime(timestamp)
	if err != nil {
		return fmt.Errorf("types.ParseDateTime ending_at (%q): %w", timestamp, err)
	}
	a.SetEndingAt(endingAt)
	return nil
}

func CreateSportMonksSeasonRecordProxy(app pbCore.App) (*SportMonksSeasonRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksSeasonsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksSeasonsCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksSeasonRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksSeasonRecordProxy(unproxiedRecord *pbCore.Record) SportMonksSeasonRecordProxy {
	proxy := &SportMonksSeasonRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksSeasonRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksSeasonRecordProxy {
	proxies := []SportMonksSeasonRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksSeasonRecordProxy(unproxiedRecord))
	}
	return proxies
}
