package userPermissionsPbPluginHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

const OrganisationsCollectionName = "organisations"

var _ pbCore.RecordProxy = (*OrganisationRecordProxy)(nil)

type OrganisationRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *OrganisationRecordProxy) UserId() string {
	return a.GetString("userId")
}

func (a *OrganisationRecordProxy) SetUserId(userId string) {
	a.Set("userId", userId)
}

func (a *OrganisationRecordProxy) OrganisationId() string {
	return a.GetString("organisationId")
}

func (a *OrganisationRecordProxy) SetOrganisationId(organisationId string) {
	a.Set("organisationId", organisationId)
}

func (a *OrganisationRecordProxy) Role() string {
	return a.GetString("role")
}

func (a *OrganisationRecordProxy) SetRole(role string) {
	a.Set("role", role)
}

func (a *OrganisationRecordProxy) Status() string {
	return a.GetString("status")
}

func (a *OrganisationRecordProxy) SetStatus(status string) {
	a.Set("status", status)
}

func CreateOrganisationRecordProxy(app pbCore.App) (*OrganisationRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(OrganisationsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("FindCollectionByNameOrId(%q): %w", OrganisationsCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	organisationRecord := &OrganisationRecordProxy{}
	organisationRecord.SetProxyRecord(record)
	return organisationRecord, nil
}

func ConvertUnproxiedRecordToOrganisationRecordProxy(unproxiedRecord *pbCore.Record) OrganisationRecordProxy {
	organisationRecord := &OrganisationRecordProxy{}
	organisationRecord.SetProxyRecord(unproxiedRecord)
	return *organisationRecord
}

func ConvertUnproxiedRecordsToOrganisationRecordProxies(unproxiedRecords []*pbCore.Record) []OrganisationRecordProxy {
	organisationRecords := []OrganisationRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		organisationRecords = append(organisationRecords, ConvertUnproxiedRecordToOrganisationRecordProxy(unproxiedRecord))
	}
	return organisationRecords
}
