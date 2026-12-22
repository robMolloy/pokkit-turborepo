package SportMonksTeamsHelpers

import (
	"fmt"
	"strconv"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func FetchTeamsResponseFromRequestRecord(app pbCore.App, teamsBySeasonIdRequestRecordProxy *SportMonksTeamsBySeasonIdRequestRecordProxy, apiToken string) error {
	teamsResponseRecordProxy, err := CreateSportMonksTeamsBySeasonIdResponseRecordProxy(app)
	if err != nil {
		return fmt.Errorf("CreateSportMonksTeamsBySeasonIdResponseRecordProxy error in FetchTeamsResponseFromRequestRecord: %w", err)
	}

	teamsResponseRecordProxy.SetStatus("pending")
	teamsResponseRecordProxy.SetRequestRelationId(teamsBySeasonIdRequestRecordProxy.Id)
	err = app.Save(teamsResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in FetchTeamsResponseFromRequestRecord: %w", err)
	}

	teams, err := SportMonksApi.FetchTeamsBySeasonId(apiToken, strconv.Itoa(teamsBySeasonIdRequestRecordProxy.SportmonksSeasonId()))
	if err != nil {
		teamsResponseRecordProxy.SetRawData(err.Error())
		teamsResponseRecordProxy.SetStatus("failed")
	} else {
		teamsResponseRecordProxy.SetRawData(teams.Raw)
		teamsResponseRecordProxy.SetStatus("success")
	}

	err = app.Save(teamsResponseRecordProxy)
	if err != nil {
		return fmt.Errorf("save error in FetchTeamsResponseFromRequestRecord: %w", err)
	}

	return nil
}