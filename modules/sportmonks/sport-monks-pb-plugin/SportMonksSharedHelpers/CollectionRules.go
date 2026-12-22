package SportMonksSharedHelpers

// ApprovedGlobalSuperadminCreateRule is the PocketBase createRule expression for
// collections that only approved global superadmins may create via the API.
const ApprovedGlobalSuperadminCreateRule = `@collection.globalUserPermissions.userId ?= @request.auth.id \n&& @collection.globalUserPermissions.role ?= \"superadmin\"\n&& @collection.globalUserPermissions.status ?= \"approved\"`