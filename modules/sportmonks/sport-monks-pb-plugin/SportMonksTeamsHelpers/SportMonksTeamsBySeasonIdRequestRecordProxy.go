package SportMonksTeamsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var _ pbCore.RecordProxy = (*SportMonksTeamsBySeasonIdRequestRecordProxy)(nil)

type SportMonksTeamsBySeasonIdRequestRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksTeamsBySeasonIdRequestRecordProxy) SportmonksSeasonId() string {
	return a.GetString("sportmonks_seasonId")
}

func (a *SportMonksTeamsBySeasonIdRequestRecordProxy) SetSportmonksSeasonId(seasonId string) {
	a.Set("sportmonks_seasonId", seasonId)
}

func CreateSportMonksTeamsBySeasonIdRequestRecordProxy(app pbCore.App) (*SportMonksTeamsBySeasonIdRequestRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksTeamsBySeasonIdRequestsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksTeamsBySeasonIdRequestsCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksTeamsBySeasonIdRequestRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksTeamsBySeasonIdRequestRecordProxy(unproxiedRecord *pbCore.Record) SportMonksTeamsBySeasonIdRequestRecordProxy {
	proxy := &SportMonksTeamsBySeasonIdRequestRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksTeamsBySeasonIdRequestRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksTeamsBySeasonIdRequestRecordProxy {
	proxies := []SportMonksTeamsBySeasonIdRequestRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksTeamsBySeasonIdRequestRecordProxy(unproxiedRecord))
	}
	return proxies
}