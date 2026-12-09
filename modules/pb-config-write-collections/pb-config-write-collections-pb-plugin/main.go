package pbConfigWriteCollectionsPbPlugin

import (
	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"

	"github.com/robMolloy/pokkit-turborepo/modules/pb-config-write-collections/pb-config-write-collections-pb-plugin/pbConfigWriteCollectionsPbPluginHooks"
)

// BindWriteCollections registers hooks that write pb_config/collections.json from database collections.
func BindWriteCollections(app pbCore.App) {
	pbConfigWriteCollectionsPbPluginHooks.BindWriteCollections(app)
}
