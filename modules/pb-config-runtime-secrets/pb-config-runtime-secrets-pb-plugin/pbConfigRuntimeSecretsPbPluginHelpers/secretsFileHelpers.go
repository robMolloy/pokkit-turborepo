package pbConfigRuntimeSecretsPbPluginHelpers

import (
	"fmt"
	"path/filepath"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	goHelpers "github.com/robMolloy/pokkit-turborepo/modules/go-helpers/go-helpers-go"
	pbConfigHelpersPbPlugin "github.com/robMolloy/pokkit-turborepo/modules/pb-config-helpers/pb-config-helpers-pb-plugin"
)

const SecretsFileName = "secrets.json"

func GetSecretsFilePath(app pbCore.App) string {
	return filepath.Join(pbConfigHelpersPbPlugin.GetPbConfigDirPath(app), SecretsFileName)
}

func GetSecretsMapFromFile(app pbCore.App) (map[string]string, error) {
	secretsFilePath := GetSecretsFilePath(app)
	secrets, err := goHelpers.ReadJsonFromFileGeneric[map[string]string](secretsFilePath)
	if err != nil {
		return nil, fmt.Errorf("failed to goHelpers.ReadJsonFromFileGeneric in GetSecretsFromFile: %w", err)
	}
	return secrets, nil
}

func LoadSecretsCollectionFromSecretsFile(app pbCore.App) error {
	secretsFromFile, err := GetSecretsMapFromFile(app)
	if err != nil {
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

	existingRecordProxies := convertUnproxiedRecordsToPbConfigRuntimeSecretRecordProxies(existingRecords)
	existingRecordProxiesByKey := map[string]*PbConfigRuntimeSecretRecordProxy{}
	for _, recordProxy := range existingRecordProxies {
		existingRecordProxiesByKey[recordProxy.Key()] = recordProxy
	}

	for key, value := range secretsFromFile {
		recordProxy := existingRecordProxiesByKey[key]
		if recordProxy == nil {
			recordProxy, err = CreatePbConfigRuntimeSecretRecordProxy(app)
			recordProxy.SetKey(key)
			if err != nil {
				return fmt.Errorf("failed to CreatePbConfigRuntimeSecretRecordProxy in LoadPbConfigRuntimeSecretsFromSecretsFile: %w", err)
			}
		}
		recordProxy.SetValue(value)

		err = app.Save(recordProxy)
		if err != nil {
			return fmt.Errorf("failed to app.Save existing record in LoadPbConfigRuntimeSecretsFromSecretsFile: %w", err)
		}

	}

	return nil
}
