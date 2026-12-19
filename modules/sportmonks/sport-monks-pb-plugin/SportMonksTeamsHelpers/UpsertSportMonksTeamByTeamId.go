package SportMonksTeamsHelpers

import (
	"database/sql"
	"errors"
	"fmt"
	"strconv"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func UpsertSportMonksTeamByTeamId(app pbCore.App, team SportMonksApi.Team) error {
	teamId := strconv.Itoa(team.ID)

	collection, err := app.FindCollectionByNameOrId(SportMonksTeamsCollectionName)
	if err != nil {
		return fmt.Errorf("app.FindCollectionByNameOrId in UpsertSportMonksTeamByTeamId (collectionName: %q): %w", SportMonksTeamsCollectionName, err)
	}

	record, err := app.FindFirstRecordByData(collection, "team_id", teamId)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return fmt.Errorf("app.FindFirstRecordByData error in UpsertSportMonksTeamByTeamId (teamId: %q): %w", teamId, err)
		}
		record = pbCore.NewRecord(collection)
	}
	teamRecordProxy := ConvertUnproxiedRecordToSportMonksTeamRecordProxy(record)

	teamRecordProxy.SetTeamId(teamId)
	teamRecordProxy.SetName(team.Name)
	teamRecordProxy.SetTeamImageUrl(team.ImagePath)

	if err := app.Save(&teamRecordProxy); err != nil {
		return fmt.Errorf("app.Save: %w", err)
	}
	return nil
}