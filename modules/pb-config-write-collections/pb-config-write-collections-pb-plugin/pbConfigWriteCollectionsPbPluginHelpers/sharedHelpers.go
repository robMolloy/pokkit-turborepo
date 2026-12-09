package pbConfigWriteCollectionsPbPluginHelpers

import (
	"path/filepath"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var ConfigDirName = "pb_config"

var GetConfigDirPath = func(app pbCore.App) string {
	return filepath.Join(app.DataDir(), "..", ConfigDirName)
}