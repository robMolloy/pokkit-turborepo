package runtimeSecretsPbPluginHelpers

import (
	"path/filepath"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var ConfigDirName = "pb_config"

var SecretsFileName = "secrets.json"

const RuntimeSecretsCollectionName = "runtime_secrets"

var GetConfigDirPath = func(app pbCore.App) string {
	return filepath.Join(app.DataDir(), "..", ConfigDirName)
}