package userPermissionsPbPlugin

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

func ElevateOrgCreatorToOrgSuperadmin(app pbCore.App, userId string, organisationId string) error {
	organisationUserPermissionsCollection, err := app.FindCollectionByNameOrId(OrganisationUserPermissionsCollectionName)
	if err != nil {
		return fmt.Errorf("error finding organisationUserPermissions collection in ElevateOrgCreatorToOrgSuperadmin: %w", err)
	}

	newRecord := pbCore.NewRecord(organisationUserPermissionsCollection)
	newRecord.Set("userId", userId)
	newRecord.Set("orgId", organisationId)
	newRecord.Set("role", "superadmin")
	newRecord.Set("status", "approved")

	err = app.Save(newRecord)

	if err != nil {
		return fmt.Errorf("error saving record in ElevateOrgCreatorToOrgSuperadmin: %w", err)
	}

	return nil
}
