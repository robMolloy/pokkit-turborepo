package pbConfigRuntimeSecretsPbPluginHelpers

import (
	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

func GetSecretByKey(app pbCore.App, key string) (*pbCore.Record, error) {
	return app.FindFirstRecordByData(PbConfigRuntimeSecretsCollectionName, "key", key)

}
