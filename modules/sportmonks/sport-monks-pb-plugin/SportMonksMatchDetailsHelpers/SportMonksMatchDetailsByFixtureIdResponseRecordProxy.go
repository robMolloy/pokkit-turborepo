package SportMonksMatchDetailsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksSharedHelpers"
)

var _ pbCore.RecordProxy = (*SportMonksMatchDetailsByFixtureIdResponseRecordProxy)(nil)

var _ SportMonksSharedHelpers.SportMonksApiResponseRecordProxy = (*SportMonksMatchDetailsByFixtureIdResponseRecordProxy)(nil)

type SportMonksMatchDetailsByFixtureIdResponseRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksMatchDetailsByFixtureIdResponseRecordProxy) Status() string {
	return a.GetString("status")
}

func (a *SportMonksMatchDetailsByFixtureIdResponseRecordProxy) SetStatus(status string) {
	a.Set("status", status)
}

func (a *SportMonksMatchDetailsByFixtureIdResponseRecordProxy) RequestRelationId() string {
	return a.GetString("requestRelationId")
}

func (a *SportMonksMatchDetailsByFixtureIdResponseRecordProxy) SetRequestRelationId(requestRelationId string) {
	a.Set("requestRelationId", requestRelationId)
}

func (a *SportMonksMatchDetailsByFixtureIdResponseRecordProxy) RawData() string {
	return a.GetString("raw_data")
}

func (a *SportMonksMatchDetailsByFixtureIdResponseRecordProxy) SetRawData(rawData any) {
	a.Set("raw_data", rawData)
}

func CreateSportMonksMatchDetailsByFixtureIdResponseRecordProxy(app pbCore.App) (*SportMonksMatchDetailsByFixtureIdResponseRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsByFixtureIdResponsesCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksMatchDetailsByFixtureIdResponsesCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksMatchDetailsByFixtureIdResponseRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksMatchDetailsByFixtureIdResponseRecordProxy(unproxiedRecord *pbCore.Record) SportMonksMatchDetailsByFixtureIdResponseRecordProxy {
	proxy := &SportMonksMatchDetailsByFixtureIdResponseRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksMatchDetailsByFixtureIdResponseRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksMatchDetailsByFixtureIdResponseRecordProxy {
	proxies := []SportMonksMatchDetailsByFixtureIdResponseRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksMatchDetailsByFixtureIdResponseRecordProxy(unproxiedRecord))
	}
	return proxies
}
