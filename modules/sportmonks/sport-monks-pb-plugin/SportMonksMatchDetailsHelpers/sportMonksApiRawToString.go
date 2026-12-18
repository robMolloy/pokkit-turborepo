package SportMonksMatchDetailsHelpers

import "fmt"

func sportMonksApiRawToString(raw any) (string, error) {
	switch value := raw.(type) {
	case string:
		return value, nil
	case []byte:
		return string(value), nil
	default:
		return "", fmt.Errorf("unexpected raw data type %T", raw)
	}
}