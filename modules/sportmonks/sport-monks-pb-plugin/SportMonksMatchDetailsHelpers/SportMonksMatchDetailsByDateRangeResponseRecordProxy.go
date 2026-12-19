package SportMonksMatchDetailsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var _ pbCore.RecordProxy = (*SportMonksMatchDetailsByDateRangeResponseRecordProxy)(nil)

type SportMonksMatchDetailsByDateRangeResponseRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksMatchDetailsByDateRangeResponseRecordProxy) Status() string {
	return a.GetString("status")
}

func (a *SportMonksMatchDetailsByDateRangeResponseRecordProxy) SetStatus(status string) {
	a.Set("status", status)
}

func (a *SportMonksMatchDetailsByDateRangeResponseRecordProxy) RequestRelationId() string {
	return a.GetString("requestRelationId")
}

func (a *SportMonksMatchDetailsByDateRangeResponseRecordProxy) SetRequestRelationId(requestRelationId string) {
	a.Set("requestRelationId", requestRelationId)
}

func (a *SportMonksMatchDetailsByDateRangeResponseRecordProxy) RawData() string {
	return a.GetString("raw_data")
}

func (a *SportMonksMatchDetailsByDateRangeResponseRecordProxy) SetRawData(rawData any) {
	a.Set("raw_data", rawData)
}

func CreateSportMonksMatchDetailsByDateRangeResponseRecordProxy(app pbCore.App) (*SportMonksMatchDetailsByDateRangeResponseRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsByDateRangeResponsesCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksMatchDetailsByDateRangeResponsesCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksMatchDetailsByDateRangeResponseRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksMatchDetailsByDateRangeResponseRecordProxy(unproxiedRecord *pbCore.Record) SportMonksMatchDetailsByDateRangeResponseRecordProxy {
	proxy := &SportMonksMatchDetailsByDateRangeResponseRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksMatchDetailsByDateRangeResponseRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksMatchDetailsByDateRangeResponseRecordProxy {
	proxies := []SportMonksMatchDetailsByDateRangeResponseRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksMatchDetailsByDateRangeResponseRecordProxy(unproxiedRecord))
	}
	return proxies
}