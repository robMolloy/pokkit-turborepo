package pbConfigRuntimeSecretsPbPluginHooks

import (
	"log"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"

	"github.com/robMolloy/pokkit-turborepo/modules/pb-config-runtime-secrets/pb-config-runtime-secrets-pb-plugin/pbConfigRuntimeSecretsPbPluginHelpers"
)

func onServeSyncSecretsCollectionWithSecretsFileHandler(e *pbCore.ServeEvent) error {
	err := pbConfigRuntimeSecretsPbPluginHelpers.SyncSecretsCollectionWithSecretsFileOnServe(e.App)
	if err != nil {
		log.Fatalf("failed to SyncSecretsCollectionWithSecretsFileOnServe in onServeSyncSecretsCollectionWithSecretsFileHandler: %v", err)
	}

	return e.Next()
}

func onPbConfigRuntimeSecretRecordChangeWriteSecretsToFileHandler(e *pbCore.RecordEvent) error {
	err := pbConfigRuntimeSecretsPbPluginHelpers.WritePbConfigRuntimeSecretsToSecretsFile(e.App)
	if err != nil {
		log.Fatalf("failed to WritePbConfigRuntimeSecretsToSecretsFile in onPbConfigRuntimeSecretRecordChangeWriteSecretsToFileHandler: %v", err)
	}

	return e.Next()
}
