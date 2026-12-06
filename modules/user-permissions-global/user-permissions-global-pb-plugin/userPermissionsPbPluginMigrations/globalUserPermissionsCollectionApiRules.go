package userPermissionsPbPluginMigrations

// PocketBase API rules for globalUserPermissions (shared by create + update migrations).
const (
	globalUserPermissionsListRule = "@request.auth.id = userId\n|| @collection.globalUserPermissions.userId ?= @request.auth.id \n\t&& @collection.globalUserPermissions.status ?= \"approved\""
	globalUserPermissionsViewRule = globalUserPermissionsListRule
	globalUserPermissionsCreateRule = "@collection.globalUserPermissions.userId ?= @request.auth.id \n&& @collection.globalUserPermissions.role ?= \"superadmin\"\n&& @collection.globalUserPermissions.status ?= \"approved\""
	globalUserPermissionsUpdateRule = "@collection.globalUserPermissions.userId ?= @request.auth.id \n&& @collection.globalUserPermissions.role ?= \"superadmin\"\n&& @collection.globalUserPermissions.status ?= \"approved\"\n&& userId ?!= @request.auth.id \n"
	globalUserPermissionsDeleteRule = "@collection.globalUserPermissions.userId ?= @request.auth.id \n\t&& @collection.globalUserPermissions.role ?= \"superadmin\"\n\t&& @collection.globalUserPermissions.status ?= \"approved\"\n\t&& userId ?!= @request.auth.id \n|| @collection.globalUserPermissions.userId ?= @request.auth.id \n\t&& @collection.globalUserPermissions.role ?!= \"superadmin\"\n\t&& @collection.globalUserPermissions.status ?= \"approved\"\n\t&& userId ?= @request.auth.id \t\n"
)