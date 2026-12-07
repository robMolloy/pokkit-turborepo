package userPermissionsOrganisationPbPluginHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

const OrganisationUserPermissionsCollectionName = "organisationUserPermissions"

var _ pbCore.RecordProxy = (*OrganisationUserPermissionRecordProxy)(nil)

type OrganisationUserPermissionRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *OrganisationUserPermissionRecordProxy) UserId() string {
	return a.GetString("userId")
}

func (a *OrganisationUserPermissionRecordProxy) SetUserId(userId string) {
	a.Set("userId", userId)
}

func (a *OrganisationUserPermissionRecordProxy) OrganisationId() string {
	return a.GetString("organisationId")
}

func (a *OrganisationUserPermissionRecordProxy) SetOrganisationId(organisationId string) {
	a.Set("organisationId", organisationId)
}

func (a *OrganisationUserPermissionRecordProxy) Role() string {
	return a.GetString("role")
}

func (a *OrganisationUserPermissionRecordProxy) SetRole(role string) {
	a.Set("role", role)
}

func (a *OrganisationUserPermissionRecordProxy) Status() string {
	return a.GetString("status")
}

func (a *OrganisationUserPermissionRecordProxy) SetStatus(status string) {
	a.Set("status", status)
}

func CreateOrganisationUserPermissionRecordProxy(app pbCore.App) (*OrganisationUserPermissionRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(OrganisationUserPermissionsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", OrganisationUserPermissionsCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	organisationUserPermissionRecord := &OrganisationUserPermissionRecordProxy{}
	organisationUserPermissionRecord.SetProxyRecord(record)
	return organisationUserPermissionRecord, nil
}

func ConvertUnproxiedRecordToOrganisationUserPermissionRecordProxy(unproxiedRecord *pbCore.Record) OrganisationUserPermissionRecordProxy {
	organisationUserPermissionRecord := &OrganisationUserPermissionRecordProxy{}
	organisationUserPermissionRecord.SetProxyRecord(unproxiedRecord)
	return *organisationUserPermissionRecord
}

func ConvertUnproxiedRecordsToOrganisationUserPermissionRecordProxies(unproxiedRecords []*pbCore.Record) []OrganisationUserPermissionRecordProxy {
	organisationUserPermissionRecords := []OrganisationUserPermissionRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		organisationUserPermissionRecords = append(organisationUserPermissionRecords, ConvertUnproxiedRecordToOrganisationUserPermissionRecordProxy(unproxiedRecord))
	}
	return organisationUserPermissionRecords
}