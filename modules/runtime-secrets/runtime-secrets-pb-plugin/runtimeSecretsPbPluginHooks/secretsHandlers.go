package runtimeSecretsPbPluginHooks

import (
	"log"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"

	"github.com/robMolloy/pokkit-turborepo/modules/runtime-secrets/runtime-secrets-pb-plugin/runtimeSecretsPbPluginHelpers"
)

func onServeWriteRuntimeSecretsToSecretsFileHandler(e *pbCore.ServeEvent) error {
	err := runtimeSecretsPbPluginHelpers.WriteRuntimeSecretsToSecretsFile(e.App)
	if err != nil {
		log.Fatalf("failed to WriteRuntimeSecretsToSecretsFile in onServeWriteRuntimeSecretsToSecretsFileHandler: %v", err)
	}

	return e.Next()
}

func onRuntimeSecretRecordChangeWriteSecretsToFileHandler(e *pbCore.RecordEvent) error {
	err := runtimeSecretsPbPluginHelpers.WriteRuntimeSecretsToSecretsFile(e.App)
	if err != nil {
		log.Fatalf("failed to WriteRuntimeSecretsToSecretsFile in onRuntimeSecretRecordChangeWriteSecretsToFileHandler: %v", err)
	}

	return e.Next()
}