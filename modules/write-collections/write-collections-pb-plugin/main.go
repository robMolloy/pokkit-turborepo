package writeCollectionsPbPlugin

import (
	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"

	"github.com/robMolloy/pokkit-turborepo/modules/write-collections/write-collections-pb-plugin/writeCollectionsPbPluginHooks"
)

// BindWriteCollections registers hooks that write pb_config/collections.json from database collections.
func BindWriteCollections(app pbCore.App) {
	writeCollectionsPbPluginHooks.BindWriteCollections(app)
}
