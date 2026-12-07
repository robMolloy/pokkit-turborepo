package userPermissionsPbPlugin

import (
	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"

	addDefaultSuperuserPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/add-default-superuser/add-default-superuser-pb-plugin"
	"github.com/robMolloy/pokkit-turborepo/modules/user-permissions-global/user-permissions-global-pb-plugin/userPermissionsPbPluginHelpers"
	"github.com/robMolloy/pokkit-turborepo/modules/user-permissions-global/user-permissions-global-pb-plugin/userPermissionsPbPluginHooks"
	"github.com/robMolloy/pokkit-turborepo/modules/user-permissions-global/user-permissions-global-pb-plugin/userPermissionsPbPluginMigrations"
)

func RegisterCreateCollectionMigrations() {
	// don't include in docs
	addDefaultSuperuserPbPlugin.BindMigration()
	userPermissionsPbPluginMigrations.RegisterCreateGlobalUserPermissionsCollectionMigration()
}

func BindElevateFirstUserToGlobalSuperAdmin(app pbCore.App) {
	userPermissionsPbPluginHooks.BindElevateFirstUserToGlobalSuperAdminOnCreateUserHook(app)
}

var GlobalUserPermissionsCollectionName = userPermissionsPbPluginHelpers.GlobalUserPermissionsCollectionName

type GlobalUserPermissionRecordProxy = userPermissionsPbPluginHelpers.GlobalUserPermissionRecordProxy

var CreateGlobalUserPermissionRecordProxy = userPermissionsPbPluginHelpers.CreateGlobalUserPermissionRecordProxy

var ConvertUnproxiedRecordToGlobalUserPermissionRecordProxy = userPermissionsPbPluginHelpers.ConvertUnproxiedRecordToGlobalUserPermissionRecordProxy
var ConvertUnproxiedRecordsToGlobalUserPermissionRecordProxies = userPermissionsPbPluginHelpers.ConvertUnproxiedRecordsToGlobalUserPermissionRecordProxies