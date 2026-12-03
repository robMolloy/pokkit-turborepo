package userPermissionsPbPlugin

import (
	migrations "github.com/robMolloy/pokkit-turborepo/modules/user-permissions/user-permissions-pb-plugin/migrations"
)

func RegisterCreateCollectionMigrations() {
	migrations.RegisterCreateGlobalUserPermissionsCollectionMigration()
	migrations.RegisterCreateOrganisationUserPermissionsCollectionMigration()
	migrations.RegisterCreateOrganisationsCollectionMigration()
}
