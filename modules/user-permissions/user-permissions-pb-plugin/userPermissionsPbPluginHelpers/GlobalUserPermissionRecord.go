package userPermissionsPbPluginHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

const GlobalUserPermissionsCollectionName = "globalUserPermissions"

var _ pbCore.RecordProxy = (*GlobalUserPermissionRecord)(nil)

type GlobalUserPermissionRecord struct {
	pbCore.BaseRecordProxy
}

func (a *GlobalUserPermissionRecord) UserId() string {
	return a.GetString("userId")
}

func (a *GlobalUserPermissionRecord) SetUserId(userId string) {
	a.Set("userId", userId)
}

func (a *GlobalUserPermissionRecord) OrganisationId() string {
	return a.GetString("organisationId")
}

func (a *GlobalUserPermissionRecord) SetOrganisationId(organisationId string) {
	a.Set("organisationId", organisationId)
}

func (a *GlobalUserPermissionRecord) Role() string {
	return a.GetString("role")
}

func (a *GlobalUserPermissionRecord) SetRole(role string) {
	a.Set("role", role)
}

func (a *GlobalUserPermissionRecord) Status() string {
	return a.GetString("status")
}

func (a *GlobalUserPermissionRecord) SetStatus(status string) {
	a.Set("status", status)
}

func CreateGlobalUserPermissionRecordProxy(app pbCore.App) (*GlobalUserPermissionRecord, error) {
	collection, err := app.FindCollectionByNameOrId(GlobalUserPermissionsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("FindCollectionByNameOrId(%q): %w", GlobalUserPermissionsCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	globalUserPermissionRecord := &GlobalUserPermissionRecord{}
	globalUserPermissionRecord.SetProxyRecord(record)
	return globalUserPermissionRecord, nil
}

func ConvertUnproxiedRecordToGlobalUserPermissionRecord(unproxiedRecord *pbCore.Record) GlobalUserPermissionRecord {
	globalUserPermissionRecord := &GlobalUserPermissionRecord{}
	globalUserPermissionRecord.SetProxyRecord(unproxiedRecord)
	return *globalUserPermissionRecord
}

func ConvertUnproxiedRecordsToGlobalUserPermissionRecords(unproxiedRecords []*pbCore.Record) []GlobalUserPermissionRecord {
	globalUserPermissionRecords := []GlobalUserPermissionRecord{}
	for _, unproxiedRecord := range unproxiedRecords {
		globalUserPermissionRecords = append(globalUserPermissionRecords, ConvertUnproxiedRecordToGlobalUserPermissionRecord(unproxiedRecord))
	}
	return globalUserPermissionRecords
}
