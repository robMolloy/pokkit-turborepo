package pocketbaseGoHelpers

import (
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
