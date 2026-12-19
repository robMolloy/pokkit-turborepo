package SportMonksTeamsHelpers

import (
	"database/sql"
	"errors"
	"fmt"
<<<<<<< HEAD
=======
	"strconv"
>>>>>>> origin/main

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func UpsertSportMonksTeamByTeamId(app pbCore.App, team SportMonksApi.Team) error {
<<<<<<< HEAD
=======
	teamId := strconv.Itoa(team.ID)

>>>>>>> origin/main
	collection, err := app.FindCollectionByNameOrId(SportMonksTeamsCollectionName)
	if err != nil {
		return fmt.Errorf("app.FindCollectionByNameOrId in UpsertSportMonksTeamByTeamId (collectionName: %q): %w", SportMonksTeamsCollectionName, err)
	}

<<<<<<< HEAD
	record, err := app.FindFirstRecordByData(collection, "name", team.Name)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return fmt.Errorf("app.FindFirstRecordByData error in UpsertSportMonksTeamByTeamId (name: %q): %w", team.Name, err)
=======
	record, err := app.FindFirstRecordByData(collection, "team_id", teamId)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return fmt.Errorf("app.FindFirstRecordByData error in UpsertSportMonksTeamByTeamId (teamId: %q): %w", teamId, err)
>>>>>>> origin/main
		}
		record = pbCore.NewRecord(collection)
	}

<<<<<<< HEAD
=======
	record.Set("team_id", teamId)
>>>>>>> origin/main
	record.Set("name", team.Name)

	if err := app.Save(record); err != nil {
		return fmt.Errorf("app.Save: %w", err)
	}
	return nil
}