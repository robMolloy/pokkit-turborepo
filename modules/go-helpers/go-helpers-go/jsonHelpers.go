package goHelpers

import (
	"encoding/json"
	"os"
)

// WriteDataToFileAsJson marshals data as indented JSON and writes it to filePath.
func WriteDataToFileAsJson(filePath string, data any) error {
	jsonData, err := json.MarshalIndent(data, "", "  ")
	if err != nil {
		return err
	}

	return os.WriteFile(filePath, jsonData, 0644)
}

// ReadJsonFromFile reads a JSON object from filePath into map[string]any.
func ReadJsonFromFile(filePath string) (map[string]any, error) {
	jsonBytes, err := os.ReadFile(filePath)
	if err != nil {
		return nil, err
	}

	result := map[string]any{}

	err = json.Unmarshal(jsonBytes, &result)
	return result, err
}

// ReadJsonFromFileGeneric reads JSON from filePath into a value of type T.
func ReadJsonFromFileGeneric[T any](filePath string) (T, error) {
	var result T

	jsonBytes, err := os.ReadFile(filePath)
	if err != nil {
		return result, err
	}

	err = json.Unmarshal(jsonBytes, &result)
	return result, err
}