package pocketbaseGoHelpers

import (
	"fmt"
	"io"
	"os"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/types"
	pbFilesystem "github.com/pocketbase/pocketbase/tools/filesystem"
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

func WriteFileToFileSystemFromKey(fsys *pbFilesystem.System, fileKey string, filePath string) error {
	buildFileReader, err := fsys.GetReader(fileKey)
	if err != nil {
		return err
	}
	defer buildFileReader.Close()

	data, err := io.ReadAll(buildFileReader)
	if err != nil {
		return err
	}

	if err := os.WriteFile(filePath, data, 0755); err != nil {
		return err
	}
	return nil
}
