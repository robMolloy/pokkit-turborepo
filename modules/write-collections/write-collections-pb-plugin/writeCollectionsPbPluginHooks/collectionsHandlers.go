package writeCollectionsPbPluginHooks

import (
	"log"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/write-collections/write-collections-pb-plugin/writeCollectionsPbPluginHelpers"
)

func onServeWriteCollectionsToCollectionsFileHandler(e *pbCore.ServeEvent) error {
	err := writeCollectionsPbPluginHelpers.WriteCollectionsToCollectionsFile(e.App)
	if err != nil {
		log.Fatalf("failed to WriteCollectionsToCollectionsFile in onServeWriteCollectionsToCollectionsFileHandler: %v", err)
	}

	return e.Next()
}

func onCollectionChangeWriteCollectionsToFileHandler(e *pbCore.CollectionEvent) error {
	err := writeCollectionsPbPluginHelpers.WriteCollectionsToCollectionsFile(e.App)
	if err != nil {
		log.Fatalf("failed to WriteCollectionsToCollectionsFile in onCollectionChangeWriteCollectionsToFileHandler: %v", err)
	}

	return e.Next()
}
