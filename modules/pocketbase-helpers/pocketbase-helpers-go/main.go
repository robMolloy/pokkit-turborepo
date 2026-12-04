package pocketbaseGoHelpers

import (
	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/types"
)

const UsersCollectionName = "users"
const SuperusersCollectionName = "_superusers"

var UsersCollectionStub = pbCore.NewCollection("auth", UsersCollectionName)
var SuperusersCollectionStub = pbCore.NewCollection("auth", SuperusersCollectionName)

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

func CreateUserRecordProxy(app pbCore.App) *UserRecordProxy {
	userRecord := pbCore.NewRecord(UsersCollectionStub)

	userRecordProxy := &UserRecordProxy{}
	userRecordProxy.SetProxyRecord(userRecord)
	return userRecordProxy
}
func ConvertUnproxiedRecordToUserRecordProxy(unproxiedRecord *pbCore.Record) *UserRecordProxy {
	userRecordProxy := UserRecordProxy{}
	userRecordProxy.SetProxyRecord(unproxiedRecord)
	return &userRecordProxy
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

func CreateSuperuserRecordProxy(app pbCore.App) *SuperuserRecordProxy {
	superuserRecord := pbCore.NewRecord(SuperusersCollectionStub)

	superuserRecordProxy := &SuperuserRecordProxy{}
	superuserRecordProxy.SetProxyRecord(superuserRecord)
	return superuserRecordProxy
}

func ConvertUnproxiedRecordToSuperuserRecordProxy(unproxiedRecord *pbCore.Record) *SuperuserRecordProxy {
	superuserRecordProxy := &SuperuserRecordProxy{}
	superuserRecordProxy.SetProxyRecord(unproxiedRecord)
	return superuserRecordProxy
}
