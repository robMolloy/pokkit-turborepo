package writeConfigPbPlugin

import (
	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"

	"github.com/robMolloy/pokkit-turborepo/modules/write-config/write-config-pb-plugin/writeConfigPbPluginHooks"
)

// BindWriteCollections registers hooks that write pb_config/collections.json from database collections.
func BindWriteCollections(app pbCore.App) {
	writeConfigPbPluginHooks.BindWriteCollections(app)
}
