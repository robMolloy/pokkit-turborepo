package SportMonksSeasonsHelpers

import (
	"database/sql"
	"errors"
	"fmt"
	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func UpsertSportMonksSeasonBySeasonId(app pbCore.App, season SportMonksApi.Season) error {
	seasonId := season.ID

	collection, err := app.FindCollectionByNameOrId(SportMonksSeasonsCollectionName)
	if err != nil {
		return fmt.Errorf("app.FindCollectionByNameOrId in UpsertSportMonksSeasonBySeasonId (collectionName: %q): %w", SportMonksSeasonsCollectionName, err)
	}

	record, err := app.FindFirstRecordByData(SportMonksSeasonsCollectionName, "sportmonks_season_id", seasonId)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return fmt.Errorf("app.FindFirstRecordByData error in UpsertSportMonksSeasonBySeasonId (seasonId: %d): %w", seasonId, err)
		}
		record = pbCore.NewRecord(collection)
	}
	seasonRecordProxy := ConvertUnproxiedRecordToSportMonksSeasonRecordProxy(record)

	seasonRecordProxy.SetSeasonId(seasonId)
	seasonRecordProxy.SetSeasonName(season.Name)
	seasonRecordProxy.SetLeagueId(season.LeagueID)

	if err := seasonRecordProxy.SetStartingAtByTimestamp(season.StartingAt); err != nil {
		return fmt.Errorf("SetStartingAtByTimestamp in UpsertSportMonksSeasonBySeasonId: %w", err)
	}
	if err := seasonRecordProxy.SetEndingAtByTimestamp(season.EndingAt); err != nil {
		return fmt.Errorf("SetEndingAtByTimestamp in UpsertSportMonksSeasonBySeasonId: %w", err)
	}

	if err := app.Save(&seasonRecordProxy); err != nil {
		return fmt.Errorf("app.Save: %w", err)
	}
	return nil
}
