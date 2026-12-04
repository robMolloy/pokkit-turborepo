package userPermissionsPbPluginHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

const OrganisationUserPermissionsCollectionName = "organisationUserPermissions"

var _ pbCore.RecordProxy = (*OrgUserPermissionRecord)(nil)

type OrgUserPermissionRecord struct {
	pbCore.BaseRecordProxy
}

func (a *OrgUserPermissionRecord) UserId() string {
	return a.GetString("userId")
}

func (a *OrgUserPermissionRecord) SetUserId(userId string) {
	a.Set("userId", userId)
}

func (a *OrgUserPermissionRecord) OrganisationId() string {
	return a.GetString("organisationId")
}

func (a *OrgUserPermissionRecord) SetOrganisationId(organisationId string) {
	a.Set("organisationId", organisationId)
}

func (a *OrgUserPermissionRecord) Role() string {
	return a.GetString("role")
}

func (a *OrgUserPermissionRecord) SetRole(role string) {
	a.Set("role", role)
}

func (a *OrgUserPermissionRecord) Status() string {
	return a.GetString("status")
}

func (a *OrgUserPermissionRecord) SetStatus(status string) {
	a.Set("status", status)
}

func CreateOrgUserPermissionRecordProxy(app pbCore.App) (*OrgUserPermissionRecord, error) {
	collection, err := app.FindCollectionByNameOrId(OrganisationUserPermissionsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("FindCollectionByNameOrId(%q): %w", OrganisationUserPermissionsCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	orgUserPermissionRecord := &OrgUserPermissionRecord{}
	orgUserPermissionRecord.SetProxyRecord(record)
	return orgUserPermissionRecord, nil
}

func ConvertUnproxiedRecordToOrgUserPermissionRecord(unproxiedRecord *pbCore.Record) OrgUserPermissionRecord {
	orgUserPermissionRecord := &OrgUserPermissionRecord{}
	orgUserPermissionRecord.SetProxyRecord(unproxiedRecord)
	return *orgUserPermissionRecord
}

func ConvertUnproxiedRecordsToOrgUserPermissionRecords(unproxiedRecords []*pbCore.Record) []OrgUserPermissionRecord {
	orgUserPermissionRecords := []OrgUserPermissionRecord{}
	for _, unproxiedRecord := range unproxiedRecords {
		orgUserPermissionRecords = append(orgUserPermissionRecords, ConvertUnproxiedRecordToOrgUserPermissionRecord(unproxiedRecord))
	}
	return orgUserPermissionRecords
}
