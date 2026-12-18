package SportMonksMatchDetailsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var _ pbCore.RecordProxy = (*SportMonksMatchDetailsWatcherByFixtureIdRecordProxy)(nil)

type SportMonksMatchDetailsWatcherByFixtureIdRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksMatchDetailsWatcherByFixtureIdRecordProxy) Status() string {
	return a.GetString("status")
}

func (a *SportMonksMatchDetailsWatcherByFixtureIdRecordProxy) SetStatus(status string) {
	a.Set("status", status)
}

func (a *SportMonksMatchDetailsWatcherByFixtureIdRecordProxy) SportmonksFixtureId() string {
	return a.GetString("sportmonks_fixtureId")
}

func (a *SportMonksMatchDetailsWatcherByFixtureIdRecordProxy) SetSportmonksFixtureId(fixtureId string) {
	a.Set("sportmonks_fixtureId", fixtureId)
}

func (a *SportMonksMatchDetailsWatcherByFixtureIdRecordProxy) RequestRelationId() string {
	return a.GetString("requestRelationId")
}

func (a *SportMonksMatchDetailsWatcherByFixtureIdRecordProxy) SetRequestRelationId(requestRelationId string) {
	a.Set("requestRelationId", requestRelationId)
}

func CreateSportMonksMatchDetailsWatcherByFixtureIdRecordProxy(app pbCore.App) (*SportMonksMatchDetailsWatcherByFixtureIdRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsWatcherByFixtureIdCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksMatchDetailsWatcherByFixtureIdCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksMatchDetailsWatcherByFixtureIdRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksMatchDetailsWatcherByFixtureIdRecordProxy(unproxiedRecord *pbCore.Record) SportMonksMatchDetailsWatcherByFixtureIdRecordProxy {
	proxy := &SportMonksMatchDetailsWatcherByFixtureIdRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksMatchDetailsWatcherByFixtureIdRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksMatchDetailsWatcherByFixtureIdRecordProxy {
	proxies := []SportMonksMatchDetailsWatcherByFixtureIdRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksMatchDetailsWatcherByFixtureIdRecordProxy(unproxiedRecord))
	}
	return proxies
}