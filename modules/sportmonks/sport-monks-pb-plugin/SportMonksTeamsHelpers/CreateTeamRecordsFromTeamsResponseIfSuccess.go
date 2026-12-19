package SportMonksTeamsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func UpsertTeamRecordsFromTeamsResponseIfSuccess(app pbCore.App, teamsResponseRecordProxy *SportMonksTeamsBySeasonIdResponseRecordProxy) error {
	if teamsResponseRecordProxy.Status() != "success" {
		return nil
	}
	rawData := teamsResponseRecordProxy.RawData()
	teamsResponse, err := SportMonksApi.ConvertJsonToTeamsBySeasonResponse(rawData)
	if err != nil {
		return fmt.Errorf("convertJsonToTeamsBySeasonResponse error in UpsertTeamRecordsFromTeamsResponseIfSuccess: %w", err)
	}

	for _, team := range teamsResponse.Data {
		if err := UpsertSportMonksTeamByTeamId(app, team); err != nil {
			return fmt.Errorf("UpsertSportMonksTeamByTeamId error in UpsertTeamRecordsFromTeamsResponseIfSuccess: %w", err)
		}
	}

	return nil
}