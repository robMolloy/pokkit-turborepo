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

const PbConfigRuntimeSecretsCollectionName = "pb_config_runtime_secrets"
const SecretsFileName = "secrets.json"

func GetSecretsFilePath(app pbCore.App) string {
	return filepath.Join(GetPbConfigDirPath(app), SecretsFileName)
}

var _ pbCore.RecordProxy = (*PbConfigRuntimeSecretRecordProxy)(nil)

type PbConfigRuntimeSecretRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *PbConfigRuntimeSecretRecordProxy) Id() string {
	return a.GetString("id")
}
func (a *PbConfigRuntimeSecretRecordProxy) Key() string {
	return a.GetString("key")
}
func (a *PbConfigRuntimeSecretRecordProxy) SetKey(key string) {
	a.Set("key", key)
}
func (a *PbConfigRuntimeSecretRecordProxy) Value() string {
	return a.GetString("value")
}
func (a *PbConfigRuntimeSecretRecordProxy) SetValue(value string) {
	a.Set("value", value)
}

func CreatePbConfigRuntimeSecretRecordProxy(app pbCore.App) (*PbConfigRuntimeSecretRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(PbConfigRuntimeSecretsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", PbConfigRuntimeSecretsCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &PbConfigRuntimeSecretRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func convertUnproxiedRecordToPbConfigRuntimeSecretRecordProxy(unproxiedRecord *pbCore.Record) *PbConfigRuntimeSecretRecordProxy {
	proxy := &PbConfigRuntimeSecretRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return proxy
}

func convertUnproxiedRecordsToPbConfigRuntimeSecretRecordProxies(unproxiedRecords []*pbCore.Record) []*PbConfigRuntimeSecretRecordProxy {
	proxies := []*PbConfigRuntimeSecretRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, convertUnproxiedRecordToPbConfigRuntimeSecretRecordProxy(unproxiedRecord))
	}
	return proxies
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
			if err != nil {
				return fmt.Errorf("failed to CreatePbConfigRuntimeSecretRecordProxy in LoadPbConfigRuntimeSecretsFromSecretsFile: %w", err)
			}
			recordProxy.SetKey(key)
		}
		recordProxy.SetValue(value)

		err = app.Save(recordProxy)
		if err != nil {
			return fmt.Errorf("failed to app.Save existing record in LoadPbConfigRuntimeSecretsFromSecretsFile: %w", err)
		}

	}

	return nil
}

// SyncSecretsCollectionWithSecretsFileOnServe loads pb_config_runtime_secrets from pb_config/secrets.json
// when that file exists; otherwise it writes the current collection to the file.
func SyncSecretsCollectionWithSecretsFileOnServe(app pbCore.App) error {
	secretsFilePath := GetSecretsFilePath(app)
	_, err := os.Stat(secretsFilePath)
	if err != nil {
		if errors.Is(err, os.ErrNotExist) {
			return WritePbConfigRuntimeSecretsToSecretsFile(app)
		}
		return fmt.Errorf("failed to os.Stat secrets file in SyncSecretsCollectionWithSecretsFileOnServe: %w", err)
	}

	return LoadSecretsCollectionFromSecretsFile(app)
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
