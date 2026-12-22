package pbConfigRuntimeSecretsPbPlugin

import (
	"ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/pb-config-runtime-secrets/pb-config-runtime-secrets-pb-plugin/pbConfigRuntimeSecretsPbPluginHooks"
	"github.com/robMolloy/pokkit-turborepo/modules/pb-config-runtime-secrets/pb-config-runtime-secrets-pb-plugin/pbConfigRuntimeSecretsPbPluginMigrations"
)

func RegisterCreateCollectionMigrations() {
	pbConfigRuntimeSecretsPbPluginMigrations.RegisterMigrationD1_PbConfigRuntimeSecretsCollection()
}

func Bind(app core.App) {
	RegisterCreateCollectionMigrations()
	pbConfigRuntimeSecretsPbPluginHooks.BindWriteSecrets(app)
}
