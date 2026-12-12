package pocketbaseGoHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/types"
)

const UsersCollectionName = "users"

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

func CreateUserRecordProxy(app pbCore.App) (*UserRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(UsersCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", UsersCollectionName, err)
	}
	userRecord := pbCore.NewRecord(collection)

	userRecordProxy := &UserRecordProxy{}
	userRecordProxy.SetProxyRecord(userRecord)
	return userRecordProxy, nil
}
func ConvertUnproxiedRecordToUserRecordProxy(unproxiedRecord *pbCore.Record) *UserRecordProxy {
	userRecordProxy := UserRecordProxy{}
	userRecordProxy.SetProxyRecord(unproxiedRecord)
	return &userRecordProxy
}
