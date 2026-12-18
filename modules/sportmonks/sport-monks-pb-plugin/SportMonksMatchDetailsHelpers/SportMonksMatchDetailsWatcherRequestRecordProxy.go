package SportMonksMatchDetailsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var _ pbCore.RecordProxy = (*SportMonksMatchDetailsWatcherRequestRecordProxy)(nil)

type SportMonksMatchDetailsWatcherRequestRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksMatchDetailsWatcherRequestRecordProxy) Status() string {
	return a.GetString("status")
}

func (a *SportMonksMatchDetailsWatcherRequestRecordProxy) SetStatus(status string) {
	a.Set("status", status)
}

func (a *SportMonksMatchDetailsWatcherRequestRecordProxy) CronJobId() string {
	return a.GetString("cronJobId")
}

func (a *SportMonksMatchDetailsWatcherRequestRecordProxy) SetCronJobId(cronJobId string) {
	a.Set("cronJobId", cronJobId)
}

func CreateSportMonksMatchDetailsWatcherRequestRecordProxy(app pbCore.App) (*SportMonksMatchDetailsWatcherRequestRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsWatcherRequestsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksMatchDetailsWatcherRequestsCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksMatchDetailsWatcherRequestRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksMatchDetailsWatcherRequestRecordProxy(unproxiedRecord *pbCore.Record) SportMonksMatchDetailsWatcherRequestRecordProxy {
	proxy := &SportMonksMatchDetailsWatcherRequestRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksMatchDetailsWatcherRequestRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksMatchDetailsWatcherRequestRecordProxy {
	proxies := []SportMonksMatchDetailsWatcherRequestRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksMatchDetailsWatcherRequestRecordProxy(unproxiedRecord))
	}
	return proxies
}