package SportMonksMatchDetailsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var _ pbCore.RecordProxy = (*SportMonksMatchDetailsResponseRecordProxy)(nil)

type SportMonksMatchDetailsResponseRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksMatchDetailsResponseRecordProxy) Status() string {
	return a.GetString("status")
}

func (a *SportMonksMatchDetailsResponseRecordProxy) SetStatus(status string) {
	a.Set("status", status)
}

func (a *SportMonksMatchDetailsResponseRecordProxy) RequestRelationId() string {
	return a.GetString("requestRelationId")
}

func (a *SportMonksMatchDetailsResponseRecordProxy) SetRequestRelationId(requestRelationId string) {
	a.Set("requestRelationId", requestRelationId)
}

func (a *SportMonksMatchDetailsResponseRecordProxy) RawData() string {
	return a.GetString("raw_data")
}

func (a *SportMonksMatchDetailsResponseRecordProxy) SetRawData(rawData any) {
	a.Set("raw_data", rawData)
}

func CreateSportMonksMatchDetailsResponseRecordProxy(app pbCore.App) (*SportMonksMatchDetailsResponseRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsResponsesCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksMatchDetailsResponsesCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksMatchDetailsResponseRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksMatchDetailsResponseRecordProxy(unproxiedRecord *pbCore.Record) SportMonksMatchDetailsResponseRecordProxy {
	proxy := &SportMonksMatchDetailsResponseRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksMatchDetailsResponseRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksMatchDetailsResponseRecordProxy {
	proxies := []SportMonksMatchDetailsResponseRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksMatchDetailsResponseRecordProxy(unproxiedRecord))
	}
	return proxies
}