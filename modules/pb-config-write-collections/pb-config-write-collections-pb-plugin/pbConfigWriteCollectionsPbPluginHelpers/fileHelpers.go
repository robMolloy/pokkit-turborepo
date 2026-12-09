package pbConfigWriteCollectionsPbPluginHelpers

import (
	"os"
	"path/filepath"
)

func writeStringToFile(path string, str string) error {
	dir := filepath.Dir(path)

	if err := os.MkdirAll(dir, 0755); err != nil {
		return err
	}

	return os.WriteFile(path, []byte(str), 0644)
}
