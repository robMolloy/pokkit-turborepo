package SportMonksLeaguesHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksSharedHelpers"
)

var _ pbCore.RecordProxy = (*SportMonksLeaguesResponseRecordProxy)(nil)

var _ SportMonksSharedHelpers.SportMonksApiResponseRecordProxy = (*SportMonksLeaguesResponseRecordProxy)(nil)

type SportMonksLeaguesResponseRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksLeaguesResponseRecordProxy) Status() string {
	return a.GetString("status")
}

func (a *SportMonksLeaguesResponseRecordProxy) SetStatus(status string) {
	a.Set("status", status)
}

func (a *SportMonksLeaguesResponseRecordProxy) RequestRelationId() string {
	return a.GetString("requestRelationId")
}

func (a *SportMonksLeaguesResponseRecordProxy) SetRequestRelationId(requestRelationId string) {
	a.Set("requestRelationId", requestRelationId)
}

func (a *SportMonksLeaguesResponseRecordProxy) RawData() string {
	return a.GetString("raw_data")
}

func (a *SportMonksLeaguesResponseRecordProxy) SetRawData(rawData any) {
	a.Set("raw_data", rawData)
}

func CreateSportMonksLeaguesResponseRecordProxy(app pbCore.App) (*SportMonksLeaguesResponseRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksLeaguesResponsesCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksLeaguesResponsesCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksLeaguesResponseRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksLeaguesResponseRecordProxy(unproxiedRecord *pbCore.Record) SportMonksLeaguesResponseRecordProxy {
	proxy := &SportMonksLeaguesResponseRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksLeaguesResponseRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksLeaguesResponseRecordProxy {
	proxies := []SportMonksLeaguesResponseRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksLeaguesResponseRecordProxy(unproxiedRecord))
	}
	return proxies
}
