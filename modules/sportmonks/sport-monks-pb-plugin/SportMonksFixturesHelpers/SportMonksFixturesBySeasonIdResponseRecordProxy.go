package SportMonksFixturesHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksSharedHelpers"
)

var _ pbCore.RecordProxy = (*SportMonksFixturesBySeasonIdResponseRecordProxy)(nil)

var _ SportMonksSharedHelpers.SportMonksApiResponseRecordProxy = (*SportMonksFixturesBySeasonIdResponseRecordProxy)(nil)

type SportMonksFixturesBySeasonIdResponseRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksFixturesBySeasonIdResponseRecordProxy) Status() string {
	return a.GetString("status")
}

func (a *SportMonksFixturesBySeasonIdResponseRecordProxy) SetStatus(status string) {
	a.Set("status", status)
}

func (a *SportMonksFixturesBySeasonIdResponseRecordProxy) RequestRelationId() string {
	return a.GetString("requestRelationId")
}

func (a *SportMonksFixturesBySeasonIdResponseRecordProxy) SetRequestRelationId(requestRelationId string) {
	a.Set("requestRelationId", requestRelationId)
}

func (a *SportMonksFixturesBySeasonIdResponseRecordProxy) RawData() string {
	return a.GetString("raw_data")
}

func (a *SportMonksFixturesBySeasonIdResponseRecordProxy) SetRawData(rawData any) {
	a.Set("raw_data", rawData)
}

func CreateSportMonksFixturesBySeasonIdResponseRecordProxy(app pbCore.App) (*SportMonksFixturesBySeasonIdResponseRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksFixturesBySeasonIdResponsesCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksFixturesBySeasonIdResponsesCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksFixturesBySeasonIdResponseRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksFixturesBySeasonIdResponseRecordProxy(unproxiedRecord *pbCore.Record) SportMonksFixturesBySeasonIdResponseRecordProxy {
	proxy := &SportMonksFixturesBySeasonIdResponseRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksFixturesBySeasonIdResponseRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksFixturesBySeasonIdResponseRecordProxy {
	proxies := []SportMonksFixturesBySeasonIdResponseRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksFixturesBySeasonIdResponseRecordProxy(unproxiedRecord))
	}
	return proxies
}
