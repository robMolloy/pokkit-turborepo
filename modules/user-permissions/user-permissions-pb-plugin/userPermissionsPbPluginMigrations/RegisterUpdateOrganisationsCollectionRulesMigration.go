package userPermissionsPbPluginMigrations

import (
	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

func strPtr(s string) *string { return &s }

const organisationsCollectionFullListViewRule = `@collection.globalUserPermissions.userId ?= @request.auth.id 
&& @collection.globalUserPermissions.role ?= "superadmin"
	|| @collection.globalUserPermissions.userId ?= @request.auth.id 
&& @collection.globalUserPermissions.status ?= "approved"
	|| @collection.organisationUserPermissions.userId ?= @request.auth.id 
&& @collection.organisationUserPermissions.status ?= "approved"
&& @collection.organisationUserPermissions.orgId ?= id
	|| @collection.organisationUserPermissions.userId ?= @request.auth.id 
&& @collection.organisationUserPermissions.role ?= "admin"
&& @collection.organisationUserPermissions.orgId ?= id`

const organisationsCollectionFullMemberWriteRule = `@collection.globalUserPermissions.userId ?= @request.auth.id 
&& @collection.globalUserPermissions.role ?= "superadmin"
	|| @collection.organisationUserPermissions.userId ?= @request.auth.id 
&& @collection.organisationUserPermissions.role ?= "admin"
&& @collection.organisationUserPermissions.status ?= "approved"
&& @collection.organisationUserPermissions.orgId ?= id`

const organisationsCollectionBootstrapRules = `@collection.globalUserPermissions.userId ?= @request.auth.id 
&& @collection.globalUserPermissions.role ?= "superadmin"
	|| @collection.globalUserPermissions.userId ?= @request.auth.id 
&& @collection.globalUserPermissions.status ?= "approved"`

const organisationsCollectionBootstrapSuperadminWriteRule = `@collection.globalUserPermissions.userId ?= @request.auth.id 
&& @collection.globalUserPermissions.role ?= "superadmin"`

func RegisterUpdateOrganisationsCollectionRulesMigration() {
	m.Register(func(app core.App) error {
		collection, err := app.FindCollectionByNameOrId("pbc_1053844701")
		if err != nil {
			return err
		}

		collection.ListRule = strPtr(organisationsCollectionFullListViewRule)
		collection.ViewRule = strPtr(organisationsCollectionFullListViewRule)
		collection.UpdateRule = strPtr(organisationsCollectionFullMemberWriteRule)
		collection.DeleteRule = strPtr(organisationsCollectionFullMemberWriteRule)

		return app.Save(collection)
	}, func(app core.App) error {
		collection, err := app.FindCollectionByNameOrId("pbc_1053844701")
		if err != nil {
			return err
		}

		collection.ListRule = strPtr(organisationsCollectionBootstrapRules)
		collection.ViewRule = strPtr(organisationsCollectionBootstrapRules)
		collection.UpdateRule = strPtr(organisationsCollectionBootstrapSuperadminWriteRule)
		collection.DeleteRule = strPtr(organisationsCollectionBootstrapSuperadminWriteRule)

		return app.Save(collection)
	})
}