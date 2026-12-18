package SportMonksMatchDetailsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

func CreateMatchDetailsRecordFromMatchDetailsResponseIfSuccess(app pbCore.App, matchDetailsResponseRecordProxy *SportMonksMatchDetailsByFixtureIdResponseRecordProxy) error {
	if matchDetailsResponseRecordProxy.Status() != "success" {
		return nil
	}
	rawData := matchDetailsResponseRecordProxy.RawData()
	if err := UpsertMatchDetailsRecordFromRawData(app, rawData); err != nil {
		return fmt.Errorf("UpsertMatchDetailsRecordFromRawData error in CreateMatchDetailsRecordFromMatchDetailsResponseIfSuccess: %w", err)
	}

	return nil
}