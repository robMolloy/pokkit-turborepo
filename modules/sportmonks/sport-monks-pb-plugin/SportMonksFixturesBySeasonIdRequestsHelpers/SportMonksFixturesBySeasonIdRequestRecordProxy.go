package SportMonksFixturesBySeasonIdRequestsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var _ pbCore.RecordProxy = (*SportMonksFixturesBySeasonIdRequestRecordProxy)(nil)

type SportMonksFixturesBySeasonIdRequestRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksFixturesBySeasonIdRequestRecordProxy) SportmonksSeasonId() string {
	return a.GetString("sportmonks_seasonId")
}

func (a *SportMonksFixturesBySeasonIdRequestRecordProxy) SetSportmonksSeasonId(seasonId string) {
	a.Set("sportmonks_seasonId", seasonId)
}

func CreateSportMonksFixturesBySeasonIdRequestRecordProxy(app pbCore.App) (*SportMonksFixturesBySeasonIdRequestRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksFixturesBySeasonIdRequestsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksFixturesBySeasonIdRequestsCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksFixturesBySeasonIdRequestRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksFixturesBySeasonIdRequestRecordProxy(unproxiedRecord *pbCore.Record) SportMonksFixturesBySeasonIdRequestRecordProxy {
	proxy := &SportMonksFixturesBySeasonIdRequestRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksFixturesBySeasonIdRequestRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksFixturesBySeasonIdRequestRecordProxy {
	proxies := []SportMonksFixturesBySeasonIdRequestRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksFixturesBySeasonIdRequestRecordProxy(unproxiedRecord))
	}
	return proxies
}