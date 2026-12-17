package SportMonksSeasonsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksSharedHelpers"
)

var _ pbCore.RecordProxy = (*SportMonksSeasonsResponseRecordProxy)(nil)

var _ SportMonksSharedHelpers.SportMonksApiResponseRecordProxy = (*SportMonksSeasonsResponseRecordProxy)(nil)

type SportMonksSeasonsResponseRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksSeasonsResponseRecordProxy) Status() string {
	return a.GetString("status")
}

func (a *SportMonksSeasonsResponseRecordProxy) SetStatus(status string) {
	a.Set("status", status)
}

func (a *SportMonksSeasonsResponseRecordProxy) RequestRelationId() string {
	return a.GetString("requestRelationId")
}

func (a *SportMonksSeasonsResponseRecordProxy) SetRequestRelationId(requestRelationId string) {
	a.Set("requestRelationId", requestRelationId)
}

func (a *SportMonksSeasonsResponseRecordProxy) RawData() string {
	return a.GetString("raw_data")
}

func (a *SportMonksSeasonsResponseRecordProxy) SetRawData(rawData any) {
	a.Set("raw_data", rawData)
}

func CreateSportMonksSeasonsResponseRecordProxy(app pbCore.App) (*SportMonksSeasonsResponseRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksSeasonsResponsesCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksSeasonsResponsesCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksSeasonsResponseRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksSeasonsResponseRecordProxy(unproxiedRecord *pbCore.Record) SportMonksSeasonsResponseRecordProxy {
	proxy := &SportMonksSeasonsResponseRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksSeasonsResponseRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksSeasonsResponseRecordProxy {
	proxies := []SportMonksSeasonsResponseRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksSeasonsResponseRecordProxy(unproxiedRecord))
	}
	return proxies
}
