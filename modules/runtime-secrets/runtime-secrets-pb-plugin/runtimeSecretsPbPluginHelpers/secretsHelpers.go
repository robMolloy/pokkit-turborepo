package runtimeSecretsPbPluginHelpers

import (
	"encoding/json"
	"fmt"
	"path/filepath"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

func GetSecretsFilePath(app pbCore.App) string {
	return filepath.Join(GetConfigDirPath(app), SecretsFileName)
}

func WriteRuntimeSecretsToSecretsFile(app pbCore.App) error {
	secretsFilePath := GetSecretsFilePath(app)

	secretsCollection, err := app.FindCollectionByNameOrId(RuntimeSecretsCollectionName)
	if err != nil {
		return fmt.Errorf("failed to find collection %s in WriteRuntimeSecretsToSecretsFile: %w", RuntimeSecretsCollectionName, err)
	}

	records, err := app.FindAllRecords(secretsCollection)
	if err != nil {
		return fmt.Errorf("failed to app.FindAllRecords in WriteRuntimeSecretsToSecretsFile: %w", err)
	}

	secretsMap := map[string]string{}
	for _, record := range records {
		secretsMap[record.GetString("key")] = record.GetString("value")
	}

	jsonData, err := json.MarshalIndent(secretsMap, "", "  ")
	if err != nil {
		return fmt.Errorf("failed to json.MarshalIndent in WriteRuntimeSecretsToSecretsFile: %w", err)
	}

	err = writeStringToFile(secretsFilePath, string(jsonData))
	if err != nil {
		return fmt.Errorf("failed to writeStringToFile in WriteRuntimeSecretsToSecretsFile: %w", err)
	}
	return nil
}