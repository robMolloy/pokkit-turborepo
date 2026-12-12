package pocketbaseGoHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/types"
)

const SuperusersCollectionName = "_superusers"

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

func CreateSuperuserRecordProxy(app pbCore.App) (*SuperuserRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SuperusersCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SuperusersCollectionName, err)
	}
	superuserRecord := pbCore.NewRecord(collection)

	superuserRecordProxy := &SuperuserRecordProxy{}
	superuserRecordProxy.SetProxyRecord(superuserRecord)
	return superuserRecordProxy, nil
}

func ConvertUnproxiedRecordToSuperuserRecordProxy(unproxiedRecord *pbCore.Record) *SuperuserRecordProxy {
	superuserRecordProxy := &SuperuserRecordProxy{}
	superuserRecordProxy.SetProxyRecord(unproxiedRecord)
	return superuserRecordProxy
}
