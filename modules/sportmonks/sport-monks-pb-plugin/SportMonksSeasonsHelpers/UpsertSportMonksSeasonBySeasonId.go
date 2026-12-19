package SportMonksSeasonsHelpers

import (
	"database/sql"
	"errors"
	"fmt"
	"strconv"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"ganigeorgiev.com/pocketbase/pocketbase/tools/types"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func UpsertSportMonksSeasonBySeasonId(app pbCore.App, season SportMonksApi.Season) error {
	seasonId := strconv.Itoa(season.ID)

	collection, err := app.FindCollectionByNameOrId(SportMonksSeasonsCollectionName)
	if err != nil {
		return fmt.Errorf("app.FindCollectionByNameOrId in UpsertSportMonksSeasonBySeasonId (collectionName: %q): %w", SportMonksSeasonsCollectionName, err)
	}

	record, err := app.FindFirstRecordByData(SportMonksSeasonsCollectionName, "season_id", seasonId)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return fmt.Errorf("app.FindFirstRecordByData error in UpsertSportMonksSeasonBySeasonId (seasonId: %q): %w", seasonId, err)
		}
		record = pbCore.NewRecord(collection)
	}
	seasonRecordProxy := ConvertUnproxiedRecordToSportMonksSeasonRecordProxy(record)

	seasonRecordProxy.SetSeasonId(seasonId)
	seasonRecordProxy.SetSeasonName(season.Name)
	seasonRecordProxy.SetLeagueId(strconv.Itoa(season.LeagueID))

	if season.StartingAt != "" {
		startingAt, err := types.ParseDateTime(season.StartingAt)
		if err != nil {
			return fmt.Errorf("types.ParseDateTime error in UpsertSportMonksSeasonBySeasonId (starting_at %q): %w", season.StartingAt, err)
		}
		seasonRecordProxy.SetStartingAt(startingAt)
	}
	if season.EndingAt != "" {
		endingAt, err := types.ParseDateTime(season.EndingAt)
		if err != nil {
			return fmt.Errorf("types.ParseDateTime error in UpsertSportMonksSeasonBySeasonId (ending_at %q): %w", season.EndingAt, err)
		}
		seasonRecordProxy.SetEndingAt(endingAt)
	}

	if err := app.Save(&seasonRecordProxy); err != nil {
		return fmt.Errorf("app.Save: %w", err)
	}
	return nil
}
