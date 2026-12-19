package SportMonksMatchDetailsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var _ pbCore.RecordProxy = (*SportMonksMatchDetailSingularResponseRecordProxy)(nil)

type SportMonksMatchDetailSingularResponseRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksMatchDetailSingularResponseRecordProxy) Status() string {
	return a.GetString("status")
}

func (a *SportMonksMatchDetailSingularResponseRecordProxy) SetStatus(status string) {
	a.Set("status", status)
}

func (a *SportMonksMatchDetailSingularResponseRecordProxy) RequestRelationId() string {
	return a.GetString("requestRelationId")
}

func (a *SportMonksMatchDetailSingularResponseRecordProxy) SetRequestRelationId(requestRelationId string) {
	a.Set("requestRelationId", requestRelationId)
}

func (a *SportMonksMatchDetailSingularResponseRecordProxy) RawData() string {
	return a.GetString("raw_data")
}

func (a *SportMonksMatchDetailSingularResponseRecordProxy) SetRawData(rawData any) {
	a.Set("raw_data", rawData)
}

func CreateSportMonksMatchDetailSingularResponseRecordProxy(app pbCore.App) (*SportMonksMatchDetailSingularResponseRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailSingularResponsesCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksMatchDetailSingularResponsesCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksMatchDetailSingularResponseRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksMatchDetailSingularResponseRecordProxy(unproxiedRecord *pbCore.Record) SportMonksMatchDetailSingularResponseRecordProxy {
	proxy := &SportMonksMatchDetailSingularResponseRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksMatchDetailSingularResponseRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksMatchDetailSingularResponseRecordProxy {
	proxies := []SportMonksMatchDetailSingularResponseRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksMatchDetailSingularResponseRecordProxy(unproxiedRecord))
	}
	return proxies
}
