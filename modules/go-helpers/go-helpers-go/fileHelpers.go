package goHelpers

import (
	"errors"
	"fmt"
	"os"
	"path/filepath"
)

// WriteStringToFile writes str to path, creating parent directories as needed.
func WriteStringToFile(path string, str string) error {
	dir := filepath.Dir(path)

	err := os.MkdirAll(dir, 0755)
	if err != nil {
		return fmt.Errorf("failed to os.MkdirAll in WriteStringToFile: %w", err)
	}

	return os.WriteFile(path, []byte(str), 0644)
}

// FileExists reports whether path exists (any file mode other than not found).
func FileExists(path string) bool {
	_, err := os.Stat(path)
	return !errors.Is(err, os.ErrNotExist)
}