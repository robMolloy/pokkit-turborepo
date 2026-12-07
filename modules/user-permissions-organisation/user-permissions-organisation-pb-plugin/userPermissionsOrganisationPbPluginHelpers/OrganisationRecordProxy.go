package userPermissionsOrganisationPbPluginHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

const OrganisationsCollectionName = "organisations"

var _ pbCore.RecordProxy = (*OrganisationRecordProxy)(nil)

type OrganisationRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *OrganisationRecordProxy) Name() string {
	return a.GetString("name")
}

func (a *OrganisationRecordProxy) SetName(name string) {
	a.Set("name", name)
}

func (a *OrganisationRecordProxy) Description() string {
	return a.GetString("description")
}

func (a *OrganisationRecordProxy) SetDescription(description string) {
	a.Set("description", description)
}

func CreateOrganisationRecordProxy(app pbCore.App) (*OrganisationRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(OrganisationsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", OrganisationsCollectionName, err)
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