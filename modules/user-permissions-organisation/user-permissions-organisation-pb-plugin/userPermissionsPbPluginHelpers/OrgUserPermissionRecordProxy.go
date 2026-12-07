package userPermissionsPbPluginHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

const OrganisationUserPermissionsCollectionName = "organisationUserPermissions"

var _ pbCore.RecordProxy = (*OrgUserPermissionRecordProxy)(nil)

type OrgUserPermissionRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *OrgUserPermissionRecordProxy) UserId() string {
	return a.GetString("userId")
}

func (a *OrgUserPermissionRecordProxy) SetUserId(userId string) {
	a.Set("userId", userId)
}

func (a *OrgUserPermissionRecordProxy) OrganisationId() string {
	return a.GetString("organisationId")
}

func (a *OrgUserPermissionRecordProxy) SetOrganisationId(organisationId string) {
	a.Set("organisationId", organisationId)
}

func (a *OrgUserPermissionRecordProxy) Role() string {
	return a.GetString("role")
}

func (a *OrgUserPermissionRecordProxy) SetRole(role string) {
	a.Set("role", role)
}

func (a *OrgUserPermissionRecordProxy) Status() string {
	return a.GetString("status")
}

func (a *OrgUserPermissionRecordProxy) SetStatus(status string) {
	a.Set("status", status)
}

func CreateOrgUserPermissionRecordProxy(app pbCore.App) (*OrgUserPermissionRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(OrganisationUserPermissionsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", OrganisationUserPermissionsCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	orgUserPermissionRecord := &OrgUserPermissionRecordProxy{}
	orgUserPermissionRecord.SetProxyRecord(record)
	return orgUserPermissionRecord, nil
}

func ConvertUnproxiedRecordToOrgUserPermissionRecordProxy(unproxiedRecord *pbCore.Record) OrgUserPermissionRecordProxy {
	orgUserPermissionRecord := &OrgUserPermissionRecordProxy{}
	orgUserPermissionRecord.SetProxyRecord(unproxiedRecord)
	return *orgUserPermissionRecord
}

func ConvertUnproxiedRecordsToOrgUserPermissionRecordProxies(unproxiedRecords []*pbCore.Record) []OrgUserPermissionRecordProxy {
	orgUserPermissionRecords := []OrgUserPermissionRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		orgUserPermissionRecords = append(orgUserPermissionRecords, ConvertUnproxiedRecordToOrgUserPermissionRecordProxy(unproxiedRecord))
	}
	return orgUserPermissionRecords
}
