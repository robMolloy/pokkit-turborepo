package pocketbaseGoHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/types"
)

const UsersCollectionName = "users"
const SuperusersCollectionName = "_superusers"

var _ pbCore.RecordProxy = (*UserRecordProxy)(nil)

type UserRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *UserRecordProxy) Id() string {
	return a.GetString("id")
}
func (a *UserRecordProxy) Email() string {
	return a.GetString("email")
}
func (a *UserRecordProxy) Name() string {
	return a.GetString("name")
}
func (a *UserRecordProxy) Avatar() string {
	return a.GetString("avatar")
}
func (a *UserRecordProxy) Created() types.DateTime {
	return a.GetDateTime("created")
}
func (a *UserRecordProxy) Updated() types.DateTime {
	return a.GetDateTime("updated")
}

func CreateUsersRecordProxy(app pbCore.App) (*UserRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(UsersCollectionName)
	if err != nil {
		return nil, fmt.Errorf("FindCollectionByNameOrId(%q): %w", UsersCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	userRecord := &UserRecordProxy{}
	userRecord.SetProxyRecord(record)
	return userRecord, nil
}

var _ pbCore.RecordProxy = (*SuperuserRecordProxy)(nil)

type SuperuserRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SuperuserRecordProxy) Id() string {
	return a.GetString("id")
}
func (a *SuperuserRecordProxy) Email() string {
	return a.GetString("email")
}
func (a *SuperuserRecordProxy) Created() types.DateTime {
	return a.GetDateTime("created")
}
func (a *SuperuserRecordProxy) Updated() types.DateTime {
	return a.GetDateTime("updated")
}

func CreateSuperusersRecordProxy(app pbCore.App) (*SuperuserRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SuperusersCollectionName)
	if err != nil {
		return nil, fmt.Errorf("FindCollectionByNameOrId(%q): %w", SuperusersCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	superuserRecord := &SuperuserRecordProxy{}
	superuserRecord.SetProxyRecord(record)
	return superuserRecord, nil
}
