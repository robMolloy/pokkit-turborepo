package SportMonksTeamsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var _ pbCore.RecordProxy = (*SportMonksTeamsBySeasonIdResponseRecordProxy)(nil)

type SportMonksTeamsBySeasonIdResponseRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksTeamsBySeasonIdResponseRecordProxy) Status() string {
	return a.GetString("status")
}

func (a *SportMonksTeamsBySeasonIdResponseRecordProxy) SetStatus(status string) {
	a.Set("status", status)
}

func (a *SportMonksTeamsBySeasonIdResponseRecordProxy) RequestRelationId() string {
	return a.GetString("requestRelationId")
}

func (a *SportMonksTeamsBySeasonIdResponseRecordProxy) SetRequestRelationId(requestRelationId string) {
	a.Set("requestRelationId", requestRelationId)
}

func (a *SportMonksTeamsBySeasonIdResponseRecordProxy) RawData() string {
	return a.GetString("raw_data")
}

func (a *SportMonksTeamsBySeasonIdResponseRecordProxy) SetRawData(rawData any) {
	a.Set("raw_data", rawData)
}

func CreateSportMonksTeamsBySeasonIdResponseRecordProxy(app pbCore.App) (*SportMonksTeamsBySeasonIdResponseRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksTeamsBySeasonIdResponsesCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksTeamsBySeasonIdResponsesCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksTeamsBySeasonIdResponseRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksTeamsBySeasonIdResponseRecordProxy(unproxiedRecord *pbCore.Record) SportMonksTeamsBySeasonIdResponseRecordProxy {
	proxy := &SportMonksTeamsBySeasonIdResponseRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksTeamsBySeasonIdResponseRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksTeamsBySeasonIdResponseRecordProxy {
	proxies := []SportMonksTeamsBySeasonIdResponseRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksTeamsBySeasonIdResponseRecordProxy(unproxiedRecord))
	}
	return proxies
}