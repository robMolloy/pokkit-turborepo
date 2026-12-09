package pbConfigWriteCollectionsPbPluginHooks

import (
	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

func BindWriteCollections(app pbCore.App) {
	app.OnCollectionAfterCreateSuccess().BindFunc(onCollectionChangeWriteCollectionsToFileHandler)
	app.OnCollectionAfterUpdateSuccess().BindFunc(onCollectionChangeWriteCollectionsToFileHandler)
	app.OnCollectionAfterDeleteSuccess().BindFunc(onCollectionChangeWriteCollectionsToFileHandler)

	app.OnServe().BindFunc(onServeWriteCollectionsToCollectionsFileHandler)
}
