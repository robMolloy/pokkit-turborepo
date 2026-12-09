package pbConfigRuntimeSecretsPbPluginHelpers

import (
	"path/filepath"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var PbConfigDirName = "pb_config"

var GetPbConfigDirPath = func(app pbCore.App) string {
	return filepath.Join(app.DataDir(), "..", PbConfigDirName)
}
