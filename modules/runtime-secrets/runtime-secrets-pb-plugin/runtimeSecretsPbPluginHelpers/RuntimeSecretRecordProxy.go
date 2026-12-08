package runtimeSecretsPbPluginHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

const RuntimeSecretsCollectionName = "runtimeSecrets"

var _ pbCore.RecordProxy = (*RuntimeSecretRecordProxy)(nil)

type RuntimeSecretRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *RuntimeSecretRecordProxy) UserId() string {
	return a.GetString("userId")
}

func (a *RuntimeSecretRecordProxy) SetUserId(userId string) {
	a.Set("userId", userId)
}

func (a *RuntimeSecretRecordProxy) Role() string {
	return a.GetString("role")
}

func (a *RuntimeSecretRecordProxy) SetRole(role string) {
	a.Set("role", role)
}

func (a *RuntimeSecretRecordProxy) Status() string {
	return a.GetString("status")
}

func (a *RuntimeSecretRecordProxy) SetStatus(status string) {
	a.Set("status", status)
}

func CreateRuntimeSecretRecordProxy(app pbCore.App) (*RuntimeSecretRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(RuntimeSecretsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", RuntimeSecretsCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	runtimeSecretRecord := &RuntimeSecretRecordProxy{}
	runtimeSecretRecord.SetProxyRecord(record)
	return runtimeSecretRecord, nil
}

func ConvertUnproxiedRecordToRuntimeSecretRecordProxy(unproxiedRecord *pbCore.Record) RuntimeSecretRecordProxy {
	runtimeSecretRecord := &RuntimeSecretRecordProxy{}
	runtimeSecretRecord.SetProxyRecord(unproxiedRecord)
	return *runtimeSecretRecord
}

func ConvertUnproxiedRecordsToRuntimeSecretRecordProxies(unproxiedRecords []*pbCore.Record) []RuntimeSecretRecordProxy {
	runtimeSecretRecords := []RuntimeSecretRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		runtimeSecretRecords = append(runtimeSecretRecords, ConvertUnproxiedRecordToRuntimeSecretRecordProxy(unproxiedRecord))
	}
	return runtimeSecretRecords
}
