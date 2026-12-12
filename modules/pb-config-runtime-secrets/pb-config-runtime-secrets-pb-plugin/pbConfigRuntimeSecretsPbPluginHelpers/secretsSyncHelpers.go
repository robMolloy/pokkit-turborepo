package pbConfigRuntimeSecretsPbPluginHelpers

import (
	"encoding/json"
	"errors"
	"fmt"
	"os"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	goHelpers "github.com/robMolloy/pokkit-turborepo/modules/go-helpers/go-helpers-go"
)

// SyncSecretsCollectionWithSecretsFileOnServe loads pb_config_runtime_secrets from pb_config/secrets.json
// when that file exists; otherwise it writes the current collection to the file.
func SyncSecretsCollectionWithSecretsFileOnServe(app pbCore.App) error {
	err := LoadSecretsCollectionFromSecretsFile(app)
	if err != nil && !errors.Is(err, os.ErrNotExist) {
		return fmt.Errorf("failed to LoadSecretsCollectionFromSecretsFile in SyncSecretsCollectionWithSecretsFileOnServe: %w", err)
	}

	return WritePbConfigRuntimeSecretsToSecretsFile(app)
}

// WritePbConfigRuntimeSecretsToSecretsFile writes pb_config_runtime_secrets records to pb_config/secrets.json.
func WritePbConfigRuntimeSecretsToSecretsFile(app pbCore.App) error {
	secretsFilePath := GetSecretsFilePath(app)

	secretsCollection, err := app.FindCollectionByNameOrId(PbConfigRuntimeSecretsCollectionName)
	if err != nil {
		return fmt.Errorf("failed to find collection %s in WritePbConfigRuntimeSecretsToSecretsFile: %w", PbConfigRuntimeSecretsCollectionName, err)
	}

	records, err := app.FindAllRecords(secretsCollection)
	if err != nil {
		return fmt.Errorf("failed to app.FindAllRecords in WritePbConfigRuntimeSecretsToSecretsFile: %w", err)
	}
	recordProxies := convertUnproxiedRecordsToPbConfigRuntimeSecretRecordProxies(records)

	secretsMap := map[string]string{}
	for _, recordProxy := range recordProxies {
		secretsMap[recordProxy.Key()] = recordProxy.Value()
	}

	jsonData, err := json.MarshalIndent(secretsMap, "", "  ")
	if err != nil {
		return fmt.Errorf("failed to json.MarshalIndent in WritePbConfigRuntimeSecretsToSecretsFile: %w", err)
	}

	err = goHelpers.WriteStringToFile(secretsFilePath, string(jsonData))
	if err != nil {
		return fmt.Errorf("failed to goHelpers.WriteStringToFile in WritePbConfigRuntimeSecretsToSecretsFile: %w", err)
	}
	return nil
}
