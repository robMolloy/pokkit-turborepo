package SportMonksTeamsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var _ pbCore.RecordProxy = (*SportMonksTeamRecordProxy)(nil)

type SportMonksTeamRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksTeamRecordProxy) Name() string {
	return a.GetString("name")
}

func (a *SportMonksTeamRecordProxy) SetName(name string) {
	a.Set("name", name)
}

func (a *SportMonksTeamRecordProxy) TeamId() string {
	return a.GetString("team_id")
}

func (a *SportMonksTeamRecordProxy) SetTeamId(teamId string) {
	a.Set("team_id", teamId)
}

func (a *SportMonksTeamRecordProxy) TeamImageUrl() string {
	return a.GetString("teamImageUrl")
}

func (a *SportMonksTeamRecordProxy) SetTeamImageUrl(teamImageUrl string) {
	a.Set("teamImageUrl", teamImageUrl)
}

func CreateSportMonksTeamRecordProxy(app pbCore.App) (*SportMonksTeamRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksTeamsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksTeamsCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksTeamRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksTeamRecordProxy(unproxiedRecord *pbCore.Record) SportMonksTeamRecordProxy {
	proxy := &SportMonksTeamRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksTeamRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksTeamRecordProxy {
	proxies := []SportMonksTeamRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksTeamRecordProxy(unproxiedRecord))
	}
	return proxies
}