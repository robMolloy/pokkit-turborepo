package SportMonksTeamsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func CreateTeamRecordsFromTeamsResponseIfSuccess(app pbCore.App, teamsResponseRecordProxy *SportMonksTeamsBySeasonIdResponseRecordProxy) error {
	if teamsResponseRecordProxy.Status() != "success" {
		return nil
	}
	rawData := teamsResponseRecordProxy.RawData()
	teamsResponse, err := SportMonksApi.ConvertJsonToTeamsBySeasonResponse(rawData)
	if err != nil {
		return fmt.Errorf("convertJsonToTeamsBySeasonResponse error in CreateTeamRecordsFromTeamsResponseIfSuccess: %w", err)
	}

	collection, err := app.FindCollectionByNameOrId(SportMonksTeamsCollectionName)
	if err != nil {
		return fmt.Errorf("app.FindCollectionByNameOrId(%q) error in CreateTeamRecordsFromTeamsResponseIfSuccess: %w", SportMonksTeamsCollectionName, err)
	}

	for _, team := range teamsResponse.Data {
		record := pbCore.NewRecord(collection)
		record.Set("name", team.Name)
		app.Save(record)
	}

	return nil
}