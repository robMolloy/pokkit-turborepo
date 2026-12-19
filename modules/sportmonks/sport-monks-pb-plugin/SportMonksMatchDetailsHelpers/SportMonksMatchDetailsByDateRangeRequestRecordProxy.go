package SportMonksMatchDetailsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/types"
)

var _ pbCore.RecordProxy = (*SportMonksMatchDetailsByDateRangeRequestRecordProxy)(nil)

type SportMonksMatchDetailsByDateRangeRequestRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksMatchDetailsByDateRangeRequestRecordProxy) StartingAt() types.DateTime {
	return a.GetDateTime("starting_at")
}

func (a *SportMonksMatchDetailsByDateRangeRequestRecordProxy) SetStartingAt(startingAt types.DateTime) {
	a.Set("starting_at", startingAt)
}

func (a *SportMonksMatchDetailsByDateRangeRequestRecordProxy) EndingAt() types.DateTime {
	return a.GetDateTime("ending_at")
}

func (a *SportMonksMatchDetailsByDateRangeRequestRecordProxy) SetEndingAt(endingAt types.DateTime) {
	a.Set("ending_at", endingAt)
}

// StartingAtForAPI returns YYYY-MM-DD for the Sport Monks fixtures/between endpoint.
func (a *SportMonksMatchDetailsByDateRangeRequestRecordProxy) StartingAtForAPI() string {
	return formatDateForSportMonksAPI(a.StartingAt())
}

// EndingAtForAPI returns YYYY-MM-DD for the Sport Monks fixtures/between endpoint.
func (a *SportMonksMatchDetailsByDateRangeRequestRecordProxy) EndingAtForAPI() string {
	return formatDateForSportMonksAPI(a.EndingAt())
}

func formatDateForSportMonksAPI(dt types.DateTime) string {
	if dt.IsZero() {
		return ""
	}
	return dt.Time().Format("2006-01-02")
}

func CreateSportMonksMatchDetailsByDateRangeRequestRecordProxy(app pbCore.App) (*SportMonksMatchDetailsByDateRangeRequestRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsByDateRangeRequestsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksMatchDetailsByDateRangeRequestsCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksMatchDetailsByDateRangeRequestRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksMatchDetailsByDateRangeRequestRecordProxy(unproxiedRecord *pbCore.Record) SportMonksMatchDetailsByDateRangeRequestRecordProxy {
	proxy := &SportMonksMatchDetailsByDateRangeRequestRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksMatchDetailsByDateRangeRequestRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksMatchDetailsByDateRangeRequestRecordProxy {
	proxies := []SportMonksMatchDetailsByDateRangeRequestRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksMatchDetailsByDateRangeRequestRecordProxy(unproxiedRecord))
	}
	return proxies
}