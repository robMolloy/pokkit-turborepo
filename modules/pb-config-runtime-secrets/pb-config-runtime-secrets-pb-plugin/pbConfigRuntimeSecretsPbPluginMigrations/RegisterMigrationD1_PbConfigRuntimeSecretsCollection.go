package pbConfigRuntimeSecretsPbPluginMigrations

import (
	"encoding/json/v2"

	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
	"github.com/robMolloy/pokkit-turborepo/modules/pb-config-runtime-secrets/pb-config-runtime-secrets-pb-plugin/pbConfigRuntimeSecretsPbPluginHelpers"
)

func CreatePbConfigRuntimeSecretsCollection(app core.App) error {
	jsonData := `{
    "id": "` + pbConfigRuntimeSecretsPbPluginHelpers.PbConfigRuntimeSecretsCollectionId + `",
    "listRule": null,
    "viewRule": null,
    "createRule": null,
    "updateRule": null,
    "deleteRule": null,
    "name": "` + pbConfigRuntimeSecretsPbPluginHelpers.PbConfigRuntimeSecretsCollectionName + `",
    "type": "base",
    "fields": [
      {
        "autogeneratePattern": "[a-z0-9]{15}",
        "help": "",
        "hidden": false,
        "id": "text3208210256",
        "max": 15,
        "min": 15,
        "name": "id",
        "pattern": "^[a-z0-9]+$",
        "presentable": false,
        "primaryKey": true,
        "required": true,
        "system": true,
        "type": "text"
      },
      {
        "autogeneratePattern": "",
        "help": "",
        "hidden": false,
        "id": "text2847193650",
        "max": 0,
        "min": 0,
        "name": "key",
        "pattern": "",
        "presentable": false,
        "primaryKey": false,
        "required": true,
        "system": false,
        "type": "text"
      },
      {
        "autogeneratePattern": "",
        "help": "",
        "hidden": false,
        "id": "text3918274650",
        "max": 0,
        "min": 0,
        "name": "value",
        "pattern": "",
        "presentable": false,
        "primaryKey": false,
        "required": true,
        "system": false,
        "type": "text"
      },
      {
        "hidden": false,
        "id": "autodate2990389176",
        "name": "created",
        "onCreate": true,
        "onUpdate": false,
        "presentable": false,
        "system": false,
        "type": "autodate"
      },
      {
        "hidden": false,
        "id": "autodate3332085495",
        "name": "updated",
        "onCreate": true,
        "onUpdate": true,
        "presentable": false,
        "system": false,
        "type": "autodate"
      }
    ],
    "indexes": ["CREATE UNIQUE INDEX ` + "`" + `idx_rs9k2m4n8p` + "`" + ` ON ` + "`" + `pb_config_runtime_secrets` + "`" + ` (` + "`" + `key` + "`" + `)"],
    "system": false
  }`

	collection := &core.Collection{}
	if err := json.Unmarshal([]byte(jsonData), &collection); err != nil {
		return err
	}

	return app.Save(collection)
}

func DeletePbConfigRuntimeSecretsCollection(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(pbConfigRuntimeSecretsPbPluginHelpers.PbConfigRuntimeSecretsCollectionId)
	if err != nil {
		return err
	}

	return app.Delete(collection)
}

func RegisterMigrationD1_PbConfigRuntimeSecretsCollection() {
	m.Register(CreatePbConfigRuntimeSecretsCollection, DeletePbConfigRuntimeSecretsCollection)
}