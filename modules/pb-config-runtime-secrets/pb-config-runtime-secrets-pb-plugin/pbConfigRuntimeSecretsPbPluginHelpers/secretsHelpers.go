package pbConfigRuntimeSecretsPbPluginHelpers

import (
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	goHelpers "github.com/robMolloy/pokkit-turborepo/modules/go-helpers/go-helpers-go"
)

func GetSecretsFilePath(app pbCore.App) string {
	return filepath.Join(GetConfigDirPath(app), SecretsFileName)
}

// LoadPbConfigRuntimeSecretsFromSecretsFile reads pb_config/secrets.json and syncs
// pb_config_runtime_secrets records to match the file. A missing secrets file is a no-op.
func LoadPbConfigRuntimeSecretsFromSecretsFile(app pbCore.App) error {
	secretsFilePath := GetSecretsFilePath(app)

	secretsFromFile, err := goHelpers.ReadJsonFromFileGeneric[map[string]string](secretsFilePath)
	if err != nil {
		if errors.Is(err, os.ErrNotExist) {
			return nil
		}
		return fmt.Errorf("failed to goHelpers.ReadJsonFromFileGeneric in LoadPbConfigRuntimeSecretsFromSecretsFile: %w", err)
	}

	secretsCollection, err := app.FindCollectionByNameOrId(PbConfigRuntimeSecretsCollectionName)
	if err != nil {
		return fmt.Errorf("failed to find collection %s in LoadPbConfigRuntimeSecretsFromSecretsFile: %w", PbConfigRuntimeSecretsCollectionName, err)
	}

	existingRecords, err := app.FindAllRecords(secretsCollection)
	if err != nil {
		return fmt.Errorf("failed to app.FindAllRecords in LoadPbConfigRuntimeSecretsFromSecretsFile: %w", err)
	}

	existingRecordsByKey := map[string]*pbCore.Record{}
	for _, record := range existingRecords {
		existingRecordsByKey[record.GetString("key")] = record
	}

	for key, value := range secretsFromFile {
		if record, ok := existingRecordsByKey[key]; ok {
			record.Set("value", value)
			err = app.Save(record)
			if err != nil {
				return fmt.Errorf("failed to app.Save existing record in LoadPbConfigRuntimeSecretsFromSecretsFile: %w", err)
			}
			delete(existingRecordsByKey, key)
			continue
		}

		newRecord := pbCore.NewRecord(secretsCollection)
		newRecord.Set("key", key)
		newRecord.Set("value", value)
		err = app.Save(newRecord)
		if err != nil {
			return fmt.Errorf("failed to app.Save new record in LoadPbConfigRuntimeSecretsFromSecretsFile: %w", err)
		}
	}

	for _, record := range existingRecordsByKey {
		err = app.Delete(record)
		if err != nil {
			return fmt.Errorf("failed to app.Delete record in LoadPbConfigRuntimeSecretsFromSecretsFile: %w", err)
		}
	}

	return nil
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
