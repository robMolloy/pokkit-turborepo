package pbConfigRuntimeSecretsPbPluginHelpers

import (
	"encoding/json"
	"fmt"
	"path/filepath"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	goHelpers "github.com/robMolloy/pokkit-turborepo/modules/go-helpers/go-helpers-go"
)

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
