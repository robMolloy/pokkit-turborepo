package pocketbaseGoHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

// NewCollectionRecord returns a new Record for a collection loaded from the app schema.
func NewCollectionRecord(app pbCore.App, collectionName string) (*pbCore.Record, error) {
	collection, err := app.FindCollectionByNameOrId(collectionName)
	if err != nil {
		return nil, fmt.Errorf("find collection %q: %w", collectionName, err)
	}

	return pbCore.NewRecord(collection), nil
}