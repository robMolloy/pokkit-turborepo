package pocketbaseGoHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/types"
)

const UsersCollectionName = "users"
const SuperusersCollectionName = "_superusers"

var _ pbCore.RecordProxy = (*UserRecord)(nil)

type UserRecord struct {
	pbCore.BaseRecordProxy
}

func (a *UserRecord) Id() string {
	return a.GetString("id")
}
func (a *UserRecord) Email() string {
	return a.GetString("email")
}
func (a *UserRecord) Name() string {
	return a.GetString("name")
}
func (a *UserRecord) Avatar() string {
	return a.GetString("avatar")
}
func (a *UserRecord) Created() types.DateTime {
	return a.GetDateTime("created")
}
func (a *UserRecord) Updated() types.DateTime {
	return a.GetDateTime("updated")
}

func CreateUsersRecordProxy(app pbCore.App) (*UserRecord, error) {
	collection, err := app.FindCollectionByNameOrId(UsersCollectionName)
	if err != nil {
		return nil, fmt.Errorf("FindCollectionByNameOrId(%q): %w", UsersCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	userRecord := &UserRecord{}
	userRecord.SetProxyRecord(record)
	return userRecord, nil
}

var _ pbCore.RecordProxy = (*SuperuserRecord)(nil)

type SuperuserRecord struct {
	pbCore.BaseRecordProxy
}

func (a *SuperuserRecord) Id() string {
	return a.GetString("id")
}
func (a *SuperuserRecord) Email() string {
	return a.GetString("email")
}
func (a *SuperuserRecord) Created() types.DateTime {
	return a.GetDateTime("created")
}
func (a *SuperuserRecord) Updated() types.DateTime {
	return a.GetDateTime("updated")
}

func CreateSuperusersRecordProxy(app pbCore.App) (*SuperuserRecord, error) {
	collection, err := app.FindCollectionByNameOrId(SuperusersCollectionName)
	if err != nil {
		return nil, fmt.Errorf("FindCollectionByNameOrId(%q): %w", SuperusersCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	superuserRecord := &SuperuserRecord{}
	superuserRecord.SetProxyRecord(record)
	return superuserRecord, nil
}
