package userPermissionsPbPluginHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

const OrganisationsCollectionName = "organisations"

var _ pbCore.RecordProxy = (*OrganisationRecord)(nil)

type OrganisationRecord struct {
	pbCore.BaseRecordProxy
}

func (a *OrganisationRecord) UserId() string {
	return a.GetString("userId")
}

func (a *OrganisationRecord) SetUserId(userId string) {
	a.Set("userId", userId)
}

func (a *OrganisationRecord) OrganisationId() string {
	return a.GetString("organisationId")
}

func (a *OrganisationRecord) SetOrganisationId(organisationId string) {
	a.Set("organisationId", organisationId)
}

func (a *OrganisationRecord) Role() string {
	return a.GetString("role")
}

func (a *OrganisationRecord) SetRole(role string) {
	a.Set("role", role)
}

func (a *OrganisationRecord) Status() string {
	return a.GetString("status")
}

func (a *OrganisationRecord) SetStatus(status string) {
	a.Set("status", status)
}

func CreateOrganisationRecordProxy(app pbCore.App) (*OrganisationRecord, error) {
	collection, err := app.FindCollectionByNameOrId(OrganisationsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("FindCollectionByNameOrId(%q): %w", OrganisationsCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	organisationRecord := &OrganisationRecord{}
	organisationRecord.SetProxyRecord(record)
	return organisationRecord, nil
}

func ConvertUnproxiedRecordToOrganisationRecord(unproxiedRecord *pbCore.Record) OrganisationRecord {
	organisationRecord := &OrganisationRecord{}
	organisationRecord.SetProxyRecord(unproxiedRecord)
	return *organisationRecord
}

func ConvertUnproxiedRecordsToOrganisationRecords(unproxiedRecords []*pbCore.Record) []OrganisationRecord {
	organisationRecords := []OrganisationRecord{}
	for _, unproxiedRecord := range unproxiedRecords {
		organisationRecords = append(organisationRecords, ConvertUnproxiedRecordToOrganisationRecord(unproxiedRecord))
	}
	return organisationRecords
}
