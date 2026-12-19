package SportMonksMatchDetailsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var _ pbCore.RecordProxy = (*SportMonksMatchDetailPluralResponseRecordProxy)(nil)

type SportMonksMatchDetailPluralResponseRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksMatchDetailPluralResponseRecordProxy) Status() string {
	return a.GetString("status")
}

func (a *SportMonksMatchDetailPluralResponseRecordProxy) SetStatus(status string) {
	a.Set("status", status)
}

func (a *SportMonksMatchDetailPluralResponseRecordProxy) RequestRelationId() string {
	return a.GetString("requestRelationId")
}

func (a *SportMonksMatchDetailPluralResponseRecordProxy) SetRequestRelationId(requestRelationId string) {
	a.Set("requestRelationId", requestRelationId)
}

func (a *SportMonksMatchDetailPluralResponseRecordProxy) RawData() string {
	return a.GetString("raw_data")
}

func (a *SportMonksMatchDetailPluralResponseRecordProxy) SetRawData(rawData any) {
	a.Set("raw_data", rawData)
}

func CreateSportMonksMatchDetailPluralResponseRecordProxy(app pbCore.App) (*SportMonksMatchDetailPluralResponseRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailPluralResponsesCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksMatchDetailPluralResponsesCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksMatchDetailPluralResponseRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksMatchDetailPluralResponseRecordProxy(unproxiedRecord *pbCore.Record) SportMonksMatchDetailPluralResponseRecordProxy {
	proxy := &SportMonksMatchDetailPluralResponseRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksMatchDetailPluralResponseRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksMatchDetailPluralResponseRecordProxy {
	proxies := []SportMonksMatchDetailPluralResponseRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksMatchDetailPluralResponseRecordProxy(unproxiedRecord))
	}
	return proxies
}