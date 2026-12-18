package SportMonksMatchDetailsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var _ pbCore.RecordProxy = (*SportMonksMatchDetailsWatcherRequestByFixtureIdRecordProxy)(nil)

type SportMonksMatchDetailsWatcherRequestByFixtureIdRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksMatchDetailsWatcherRequestByFixtureIdRecordProxy) SportmonksFixtureId() string {
	return a.GetString("sportmonks_fixtureId")
}

func (a *SportMonksMatchDetailsWatcherRequestByFixtureIdRecordProxy) SetSportmonksFixtureId(fixtureId string) {
	a.Set("sportmonks_fixtureId", fixtureId)
}

func CreateSportMonksMatchDetailsWatcherRequestByFixtureIdRecordProxy(app pbCore.App) (*SportMonksMatchDetailsWatcherRequestByFixtureIdRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsWatcherRequestsByFixtureIdCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksMatchDetailsWatcherRequestsByFixtureIdCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksMatchDetailsWatcherRequestByFixtureIdRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksMatchDetailsWatcherRequestByFixtureIdRecordProxy(unproxiedRecord *pbCore.Record) SportMonksMatchDetailsWatcherRequestByFixtureIdRecordProxy {
	proxy := &SportMonksMatchDetailsWatcherRequestByFixtureIdRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksMatchDetailsWatcherRequestByFixtureIdRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksMatchDetailsWatcherRequestByFixtureIdRecordProxy {
	proxies := []SportMonksMatchDetailsWatcherRequestByFixtureIdRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksMatchDetailsWatcherRequestByFixtureIdRecordProxy(unproxiedRecord))
	}
	return proxies
}