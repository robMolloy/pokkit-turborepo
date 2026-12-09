package pbConfigRuntimeSecretsPbPluginHooks

import (
	"log"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"

	"github.com/robMolloy/pokkit-turborepo/modules/pb-config-runtime-secrets/pb-config-runtime-secrets-pb-plugin/pbConfigRuntimeSecretsPbPluginHelpers"
)

func onPbConfigRuntimeSecretRecordChangeWriteSecretsToFileHandler(e *pbCore.RecordEvent) error {
	err := pbConfigRuntimeSecretsPbPluginHelpers.WritePbConfigRuntimeSecretsToSecretsFile(e.App)
	if err != nil {
		log.Fatalf("failed to WritePbConfigRuntimeSecretsToSecretsFile in onPbConfigRuntimeSecretRecordChangeWriteSecretsToFileHandler: %v", err)
	}

	return e.Next()
}

func onServeSyncPbConfigRuntimeSecretsWithSecretsFileHandler(se *pbCore.ServeEvent) error {
	err := pbConfigRuntimeSecretsPbPluginHelpers.SyncPbConfigRuntimeSecretsWithSecretsFile(se.App)
	if err != nil {
		log.Fatalf("failed to SyncPbConfigRuntimeSecretsWithSecretsFile in onServeSyncPbConfigRuntimeSecretsWithSecretsFileHandler: %v", err)
	}

	return se.Next()
}
