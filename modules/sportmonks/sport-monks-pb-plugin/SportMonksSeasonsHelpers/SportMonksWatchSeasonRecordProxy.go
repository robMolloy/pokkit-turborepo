package SportMonksSeasonsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var _ pbCore.RecordProxy = (*SportMonksWatchSeasonRecordProxy)(nil)

type SportMonksWatchSeasonRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksWatchSeasonRecordProxy) SeasonId() int {
	return a.GetInt("sportmonks_season_id")
}

func (a *SportMonksWatchSeasonRecordProxy) SetSeasonId(seasonId int) {
	a.Set("sportmonks_season_id", seasonId)
}

func CreateSportMonksWatchSeasonRecordProxy(app pbCore.App) (*SportMonksWatchSeasonRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksWatchSeasonsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksWatchSeasonsCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksWatchSeasonRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksWatchSeasonRecordProxy(unproxiedRecord *pbCore.Record) SportMonksWatchSeasonRecordProxy {
	proxy := &SportMonksWatchSeasonRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksWatchSeasonRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksWatchSeasonRecordProxy {
	proxies := []SportMonksWatchSeasonRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksWatchSeasonRecordProxy(unproxiedRecord))
	}
	return proxies
}