package addDefaultSuperuserPbPlugin

import (
	"github.com/robMolloy/pokkit-turborepo/modules/add-default-superuser/add-default-superuser-pb-plugin/addDefaultSuperuserPbPluginMigrations"
)

var DefaultSuperuserEmail = addDefaultSuperuserPbPluginMigrations.DefaultSuperuserEmail
var DefaultSuperuserPassword = addDefaultSuperuserPbPluginMigrations.DefaultSuperuserPassword

func BindMigration() {
	addDefaultSuperuserPbPluginMigrations.RegisterMigrationA1_DefaultSuperuser()
}