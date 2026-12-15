package SportMonksLeaguesRequestsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var _ pbCore.RecordProxy = (*SportMonksLeaguesRequestRecordProxy)(nil)

type SportMonksLeaguesRequestRecordProxy struct {
	pbCore.BaseRecordProxy
}

func CreateSportMonksLeaguesRequestRecordProxy(app pbCore.App) (*SportMonksLeaguesRequestRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksLeaguesRequestsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksLeaguesRequestsCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksLeaguesRequestRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksLeaguesRequestRecordProxy(unproxiedRecord *pbCore.Record) SportMonksLeaguesRequestRecordProxy {
	proxy := &SportMonksLeaguesRequestRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksLeaguesRequestRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksLeaguesRequestRecordProxy {
	proxies := []SportMonksLeaguesRequestRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksLeaguesRequestRecordProxy(unproxiedRecord))
	}
	return proxies
}