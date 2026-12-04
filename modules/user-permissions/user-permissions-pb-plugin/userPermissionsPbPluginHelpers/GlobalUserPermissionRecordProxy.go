package userPermissionsPbPluginHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

const GlobalUserPermissionsCollectionName = "globalUserPermissions"

var _ pbCore.RecordProxy = (*GlobalUserPermissionRecordProxy)(nil)

type GlobalUserPermissionRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *GlobalUserPermissionRecordProxy) UserId() string {
	return a.GetString("userId")
}

func (a *GlobalUserPermissionRecordProxy) SetUserId(userId string) {
	a.Set("userId", userId)
}

func (a *GlobalUserPermissionRecordProxy) OrganisationId() string {
	return a.GetString("organisationId")
}

func (a *GlobalUserPermissionRecordProxy) SetOrganisationId(organisationId string) {
	a.Set("organisationId", organisationId)
}

func (a *GlobalUserPermissionRecordProxy) Role() string {
	return a.GetString("role")
}

func (a *GlobalUserPermissionRecordProxy) SetRole(role string) {
	a.Set("role", role)
}

func (a *GlobalUserPermissionRecordProxy) Status() string {
	return a.GetString("status")
}

func (a *GlobalUserPermissionRecordProxy) SetStatus(status string) {
	a.Set("status", status)
}

func CreateGlobalUserPermissionRecordProxy(app pbCore.App) (*GlobalUserPermissionRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(GlobalUserPermissionsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("FindCollectionByNameOrId(%q): %w", GlobalUserPermissionsCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	globalUserPermissionRecord := &GlobalUserPermissionRecordProxy{}
	globalUserPermissionRecord.SetProxyRecord(record)
	return globalUserPermissionRecord, nil
}

func ConvertUnproxiedRecordToGlobalUserPermissionRecordProxy(unproxiedRecord *pbCore.Record) GlobalUserPermissionRecordProxy {
	globalUserPermissionRecord := &GlobalUserPermissionRecordProxy{}
	globalUserPermissionRecord.SetProxyRecord(unproxiedRecord)
	return *globalUserPermissionRecord
}

func ConvertUnproxiedRecordsToGlobalUserPermissionRecordProxies(unproxiedRecords []*pbCore.Record) []GlobalUserPermissionRecordProxy {
	globalUserPermissionRecords := []GlobalUserPermissionRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		globalUserPermissionRecords = append(globalUserPermissionRecords, ConvertUnproxiedRecordToGlobalUserPermissionRecordProxy(unproxiedRecord))
	}
	return globalUserPermissionRecords
}
