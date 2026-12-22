package SportMonksStandingsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var _ pbCore.RecordProxy = (*SportMonksStandingsResponseRecordProxy)(nil)

type SportMonksStandingsResponseRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksStandingsResponseRecordProxy) Status() string {
	return a.GetString("status")
}

func (a *SportMonksStandingsResponseRecordProxy) SetStatus(status string) {
	a.Set("status", status)
}

func (a *SportMonksStandingsResponseRecordProxy) RequestRelationId() string {
	return a.GetString("requestRelationId")
}

func (a *SportMonksStandingsResponseRecordProxy) SetRequestRelationId(requestRelationId string) {
	a.Set("requestRelationId", requestRelationId)
}

func (a *SportMonksStandingsResponseRecordProxy) RawData() string {
	return a.GetString("raw_data")
}

func (a *SportMonksStandingsResponseRecordProxy) SetRawData(rawData any) {
	a.Set("raw_data", rawData)
}

func CreateSportMonksStandingsResponseRecordProxy(app pbCore.App) (*SportMonksStandingsResponseRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksStandingsResponsesCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksStandingsResponsesCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksStandingsResponseRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksStandingsResponseRecordProxy(unproxiedRecord *pbCore.Record) SportMonksStandingsResponseRecordProxy {
	proxy := &SportMonksStandingsResponseRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksStandingsResponseRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksStandingsResponseRecordProxy {
	proxies := []SportMonksStandingsResponseRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksStandingsResponseRecordProxy(unproxiedRecord))
	}
	return proxies
}