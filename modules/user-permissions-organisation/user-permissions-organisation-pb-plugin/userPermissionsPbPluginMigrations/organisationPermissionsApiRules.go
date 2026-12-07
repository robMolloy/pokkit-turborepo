package userPermissionsPbPluginMigrations

// PocketBase API rules aligned with user-permissions-organisation-docs permission matrices.
const organisationsCollectionListViewRule = `@collection.globalUserPermissions.userId ?= @request.auth.id 
&& @collection.globalUserPermissions.status ?= "approved"
	|| @collection.organisationUserPermissions.userId ?= @request.auth.id 
&& @collection.organisationUserPermissions.status ?= "approved"
&& @collection.organisationUserPermissions.orgId ?= id`

const organisationsCollectionUpdateDeleteRule = `@collection.organisationUserPermissions.userId ?= @request.auth.id 
&& @collection.organisationUserPermissions.role ?= "superadmin"
&& @collection.organisationUserPermissions.status ?= "approved"
&& @collection.organisationUserPermissions.orgId ?= id`

const organisationUserPermissionsListViewRule = `@request.auth.id ?= userId
	|| @collection.organisationUserPermissions.userId ?= @request.auth.id 
&& @collection.organisationUserPermissions.status ?= "approved"
&& @collection.organisationUserPermissions.orgId ?= orgId`

const organisationUserPermissionsCreateRule = `@request.auth.id != "" 
&& (
	(
		userId = @request.auth.id 
		&& role = "standard" 
		&& status = "pending" 
		&& @collection.globalUserPermissions.userId ?= @request.auth.id 
		&& @collection.globalUserPermissions.status ?= "approved"
	)
	|| (
		@collection.organisationUserPermissions.userId ?= @request.auth.id 
		&& @collection.organisationUserPermissions.role ?= "superadmin"
		&& @collection.organisationUserPermissions.status ?= "approved"
		&& @collection.organisationUserPermissions.orgId ?= orgId
		&& @collection.organisationUserPermissions.userId ?!= userId
	)
)`

const organisationUserPermissionsUpdateRule = `@collection.organisationUserPermissions.userId ?= @request.auth.id 
&& @collection.organisationUserPermissions.role ?= "superadmin"
&& @collection.organisationUserPermissions.status ?= "approved"
&& @collection.organisationUserPermissions.orgId ?= orgId
&& @collection.organisationUserPermissions.userId ?!= userId
&& @request.body.orgId = orgId
&& @request.body.userId:changed = false`

const organisationUserPermissionsDeleteRule = `@collection.organisationUserPermissions.userId ?= @request.auth.id 
&& @collection.organisationUserPermissions.role ?= "superadmin"
&& @collection.organisationUserPermissions.status ?= "approved"
&& @collection.organisationUserPermissions.orgId ?= orgId
&& @collection.organisationUserPermissions.userId ?!= userId`