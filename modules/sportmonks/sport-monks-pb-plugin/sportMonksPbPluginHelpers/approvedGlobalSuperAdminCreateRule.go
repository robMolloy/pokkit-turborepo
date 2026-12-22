package sportMonksPbPluginHelpers

// ApprovedGlobalSuperAdminCreateRuleJSON is the PocketBase createRule for Sport Monks collections:
// only an approved global superadmin may create records via the API.
// Matches organisations createRule in user-permissions-organisation RegisterMigrationC3.
const ApprovedGlobalSuperAdminCreateRuleJSON = "@collection.globalUserPermissions.userId ?= @request.auth.id \n&& @collection.globalUserPermissions.role ?= \"superadmin\"\n&& @collection.globalUserPermissions.status ?= \"approved\""
