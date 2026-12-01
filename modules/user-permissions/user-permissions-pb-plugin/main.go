package userPermissionsPbPlugin

import (
	migrations "github.com/robMolloy/pokkit-turborepo/modules/user-permissions/user-permissions-pb-plugin/migrations"
)

func BindMigrations() {
	migrations.RegisterCreateGlobalUserPermissionsCollectionMigration()
	migrations.RegisterCreateOrganisationCollectionMigration()
	migrations.RegisterCreateOrganisationUserPermissionsCollectionMigration()
}
