package pbConfigRuntimeSecretsPbPluginHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var _ pbCore.RecordProxy = (*PbConfigRuntimeSecretRecordProxy)(nil)

type PbConfigRuntimeSecretRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *PbConfigRuntimeSecretRecordProxy) Id() string {
	return a.GetString("id")
}
func (a *PbConfigRuntimeSecretRecordProxy) Key() string {
	return a.GetString("key")
}
func (a *PbConfigRuntimeSecretRecordProxy) SetKey(key string) {
	a.Set("key", key)
}
func (a *PbConfigRuntimeSecretRecordProxy) Value() string {
	return a.GetString("value")
}
func (a *PbConfigRuntimeSecretRecordProxy) SetValue(value string) {
	a.Set("value", value)
}

func CreatePbConfigRuntimeSecretRecordProxy(app pbCore.App) (*PbConfigRuntimeSecretRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(PbConfigRuntimeSecretsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", PbConfigRuntimeSecretsCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &PbConfigRuntimeSecretRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func convertUnproxiedRecordToPbConfigRuntimeSecretRecordProxy(unproxiedRecord *pbCore.Record) *PbConfigRuntimeSecretRecordProxy {
	proxy := &PbConfigRuntimeSecretRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return proxy
}

func convertUnproxiedRecordsToPbConfigRuntimeSecretRecordProxies(unproxiedRecords []*pbCore.Record) []*PbConfigRuntimeSecretRecordProxy {
	proxies := []*PbConfigRuntimeSecretRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, convertUnproxiedRecordToPbConfigRuntimeSecretRecordProxy(unproxiedRecord))
	}
	return proxies
}
