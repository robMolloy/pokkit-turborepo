package SportMonksMatchDetailsByFixtureIdRequestsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var _ pbCore.RecordProxy = (*SportMonksMatchDetailsByFixtureIdRequestRecordProxy)(nil)

type SportMonksMatchDetailsByFixtureIdRequestRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksMatchDetailsByFixtureIdRequestRecordProxy) SportmonksFixtureId() string {
	return a.GetString("sportmonks_fixtureId")
}

func (a *SportMonksMatchDetailsByFixtureIdRequestRecordProxy) SetSportmonksFixtureId(fixtureId string) {
	a.Set("sportmonks_fixtureId", fixtureId)
}

func CreateSportMonksMatchDetailsByFixtureIdRequestRecordProxy(app pbCore.App) (*SportMonksMatchDetailsByFixtureIdRequestRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsByFixtureIdRequestsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksMatchDetailsByFixtureIdRequestsCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksMatchDetailsByFixtureIdRequestRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksMatchDetailsByFixtureIdRequestRecordProxy(unproxiedRecord *pbCore.Record) SportMonksMatchDetailsByFixtureIdRequestRecordProxy {
	proxy := &SportMonksMatchDetailsByFixtureIdRequestRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksMatchDetailsByFixtureIdRequestRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksMatchDetailsByFixtureIdRequestRecordProxy {
	proxies := []SportMonksMatchDetailsByFixtureIdRequestRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksMatchDetailsByFixtureIdRequestRecordProxy(unproxiedRecord))
	}
	return proxies
}