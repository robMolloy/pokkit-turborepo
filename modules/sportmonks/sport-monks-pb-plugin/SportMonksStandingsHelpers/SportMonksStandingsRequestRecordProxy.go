package SportMonksStandingsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var _ pbCore.RecordProxy = (*SportMonksStandingsRequestRecordProxy)(nil)

type SportMonksStandingsRequestRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksStandingsRequestRecordProxy) SportmonksSeasonId() int {
	return a.GetInt("sportmonks_seasonId")
}

func (a *SportMonksStandingsRequestRecordProxy) SetSportmonksSeasonId(seasonId int) {
	a.Set("sportmonks_seasonId", seasonId)
}

func CreateSportMonksStandingsRequestRecordProxy(app pbCore.App) (*SportMonksStandingsRequestRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksStandingsRequestsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksStandingsRequestsCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksStandingsRequestRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksStandingsRequestRecordProxy(unproxiedRecord *pbCore.Record) SportMonksStandingsRequestRecordProxy {
	proxy := &SportMonksStandingsRequestRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksStandingsRequestRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksStandingsRequestRecordProxy {
	proxies := []SportMonksStandingsRequestRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksStandingsRequestRecordProxy(unproxiedRecord))
	}
	return proxies
}