package pbConfigWriteCollectionsPbPluginHooks

import (
	"log"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/pb-config-write-collections/pb-config-write-collections-pb-plugin/pbConfigWriteCollectionsPbPluginHelpers"
)

func onServeWriteCollectionsToCollectionsFileHandler(e *pbCore.ServeEvent) error {
	err := pbConfigWriteCollectionsPbPluginHelpers.WriteCollectionsToCollectionsFile(e.App)
	if err != nil {
		log.Fatalf("failed to WriteCollectionsToCollectionsFile in onServeWriteCollectionsToCollectionsFileHandler: %v", err)
	}

	return e.Next()
}

func onCollectionChangeWriteCollectionsToFileHandler(e *pbCore.CollectionEvent) error {
	err := pbConfigWriteCollectionsPbPluginHelpers.WriteCollectionsToCollectionsFile(e.App)
	if err != nil {
		log.Fatalf("failed to WriteCollectionsToCollectionsFile in onCollectionChangeWriteCollectionsToFileHandler: %v", err)
	}

	return e.Next()
}
