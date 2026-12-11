package pbConfigRuntimeSecretsPbPlugin

import (
	"ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/pb-config-runtime-secrets/pb-config-runtime-secrets-pb-plugin/pbConfigRuntimeSecretsPbPluginHooks"
	"github.com/robMolloy/pokkit-turborepo/modules/pb-config-runtime-secrets/pb-config-runtime-secrets-pb-plugin/pbConfigRuntimeSecretsPbPluginMigrations"
)

func Bind(app core.App) {
	pbConfigRuntimeSecretsPbPluginHooks.BindWriteSecrets(app)
	pbConfigRuntimeSecretsPbPluginMigrations.RegisterCreatePbConfigRuntimeSecretsCollectionMigration()
}
