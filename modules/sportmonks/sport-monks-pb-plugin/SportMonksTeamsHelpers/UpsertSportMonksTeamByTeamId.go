package SportMonksTeamsHelpers

import (
	"database/sql"
	"errors"
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func UpsertSportMonksTeamByTeamId(app pbCore.App, team SportMonksApi.Team) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksTeamsCollectionName)
	if err != nil {
		return fmt.Errorf("app.FindCollectionByNameOrId in UpsertSportMonksTeamByTeamId (collectionName: %q): %w", SportMonksTeamsCollectionName, err)
	}

	record, err := app.FindFirstRecordByData(collection, "name", team.Name)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return fmt.Errorf("app.FindFirstRecordByData error in UpsertSportMonksTeamByTeamId (name: %q): %w", team.Name, err)
		}
		record = pbCore.NewRecord(collection)
	}

	record.Set("name", team.Name)

	if err := app.Save(record); err != nil {
		return fmt.Errorf("app.Save: %w", err)
	}
	return nil
}