package SportMonksSeasonsRequestsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var _ pbCore.RecordProxy = (*SportMonksSeasonsRequestRecordProxy)(nil)

type SportMonksSeasonsRequestRecordProxy struct {
	pbCore.BaseRecordProxy
}

func CreateSportMonksSeasonsRequestRecordProxy(app pbCore.App) (*SportMonksSeasonsRequestRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksSeasonsRequestsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksSeasonsRequestsCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksSeasonsRequestRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksSeasonsRequestRecordProxy(unproxiedRecord *pbCore.Record) SportMonksSeasonsRequestRecordProxy {
	proxy := &SportMonksSeasonsRequestRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksSeasonsRequestRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksSeasonsRequestRecordProxy {
	proxies := []SportMonksSeasonsRequestRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksSeasonsRequestRecordProxy(unproxiedRecord))
	}
	return proxies
}