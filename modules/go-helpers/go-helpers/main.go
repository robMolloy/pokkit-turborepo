package goHelpers

import (
	"fmt"
	"os"
	"path/filepath"
)

func WriteStringToFile(path string, str string) error {
	dir := filepath.Dir(path)

	err := os.MkdirAll(dir, 0755)
	if err != nil {
		return fmt.Errorf("failed to os.MkdirAll in WriteStringToFile: %w", err)
	}

	return os.WriteFile(path, []byte(str), 0644)
}
