package SportMonksMatchDetailsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var _ pbCore.RecordProxy = (*SportMonksMatchDetailsRecordProxy)(nil)

type SportMonksMatchDetailsRecordProxy struct {
	pbCore.BaseRecordProxy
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