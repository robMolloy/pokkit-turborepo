package pbConfigRuntimeSecretsPbPluginHelpers

import (
	"path/filepath"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var ConfigDirName = "pb_config"

var SecretsFileName = "secrets.json"

const PbConfigRuntimeSecretsCollectionName = "pb_config_runtime_secrets"

var GetConfigDirPath = func(app pbCore.App) string {
	return filepath.Join(app.DataDir(), "..", ConfigDirName)
}