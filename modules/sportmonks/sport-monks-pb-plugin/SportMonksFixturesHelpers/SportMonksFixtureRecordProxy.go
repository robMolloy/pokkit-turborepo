package SportMonksFixturesHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var _ pbCore.RecordProxy = (*SportMonksFixtureRecordProxy)(nil)

type SportMonksFixtureRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksFixtureRecordProxy) RawData() any {
	return a.Get("raw_data")
}

func (a *SportMonksFixtureRecordProxy) SetRawData(rawData any) {
	a.Set("raw_data", rawData)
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