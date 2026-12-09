package pbConfigWriteCollectionsPbPluginHelpers

import (
	"encoding/json"
	"fmt"
	"path/filepath"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	goHelpers "github.com/robMolloy/pokkit-turborepo/modules/go-helpers/go-helpers-go"
)

var collectionsFileName = "collections.json"

func GetCollectionsFilePath(app pbCore.App) string {
	return filepath.Join(GetConfigDirPath(app), collectionsFileName)
}

func WriteCollectionsToCollectionsFile(app pbCore.App) error {
	collectionsFilePath := GetCollectionsFilePath(app)

	collectionsData, err := app.FindAllCollections()
	if err != nil {
		return fmt.Errorf("failed to app.FindAllCollections in WriteCollectionsToCollectionsFile: %w", err)
	}

	jsonData, err := json.MarshalIndent(collectionsData, "", "  ")
	if err != nil {
		return fmt.Errorf("failed to json.MarshalIndent in WriteCollectionsToCollectionsFile: %w", err)
	}

	err = goHelpers.WriteStringToFile(collectionsFilePath, string(jsonData))
	if err != nil {
		return fmt.Errorf("failed to goHelpers.WriteStringToFile in WriteCollectionsToCollectionsFile: %w", err)
	}
	return nil
}
