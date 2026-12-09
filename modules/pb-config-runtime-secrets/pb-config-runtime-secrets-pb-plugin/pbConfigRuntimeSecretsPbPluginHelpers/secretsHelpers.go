package pbConfigRuntimeSecretsPbPluginHelpers

import (
	"encoding/json"
	"fmt"
	"path/filepath"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	goHelpers "github.com/robMolloy/pokkit-turborepo/modules/go-helpers/go-helpers-go"
)

// SyncPbConfigRuntimeSecretsWithSecretsFile loads pb_config_runtime_secrets from
// pb_config/secrets.json when that file exists; otherwise it creates the file from
// the current collection records.
func SyncPbConfigRuntimeSecretsWithSecretsFile(app pbCore.App) error {
	secretsFilePath := GetSecretsFilePath(app)
	if goHelpers.FileExists(secretsFilePath) {
		return LoadPbConfigRuntimeSecretsFromSecretsFile(app)
	}
	return WritePbConfigRuntimeSecretsToSecretsFile(app)
}

func LoadPbConfigRuntimeSecretsFromSecretsFile(app pbCore.App) error {
	secretsFilePath := GetSecretsFilePath(app)

	secretsMap, err := goHelpers.ReadJsonFromFileGeneric[map[string]string](secretsFilePath)
	if err != nil {
		return fmt.Errorf("failed to ReadJsonFromFileGeneric in LoadPbConfigRuntimeSecretsFromSecretsFile: %w", err)
	}

	secretsCollection, err := app.FindCollectionByNameOrId(PbConfigRuntimeSecretsCollectionName)
	if err != nil {
		return fmt.Errorf("failed to find collection %s in LoadPbConfigRuntimeSecretsFromSecretsFile: %w", PbConfigRuntimeSecretsCollectionName, err)
	}

	existingRecords, err := app.FindAllRecords(secretsCollection)
	if err != nil {
		return fmt.Errorf("failed to app.FindAllRecords in LoadPbConfigRuntimeSecretsFromSecretsFile: %w", err)
	}

	for _, record := range existingRecords {
		if err := app.Delete(record); err != nil {
			return fmt.Errorf("failed to app.Delete in LoadPbConfigRuntimeSecretsFromSecretsFile: %w", err)
		}
	}

	for key, value := range secretsMap {
		newRecord := pbCore.NewRecord(secretsCollection)
		newRecord.Set("key", key)
		newRecord.Set("value", value)

		if err := app.Save(newRecord); err != nil {
			return fmt.Errorf("failed to app.Save in LoadPbConfigRuntimeSecretsFromSecretsFile: %w", err)
		}
	}

	return nil
}

func GetSecretsFilePath(app pbCore.App) string {
	return filepath.Join(GetConfigDirPath(app), SecretsFileName)
}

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

	secretsMap := map[string]string{}
	for _, record := range records {
		secretsMap[record.GetString("key")] = record.GetString("value")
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
