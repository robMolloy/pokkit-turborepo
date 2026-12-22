package SportMonksLeaguesHelpers

import (
	"database/sql"
	"errors"
	"fmt"
	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func UpsertSportMonksLeagueByLeagueId(app pbCore.App, league SportMonksApi.League) error {
	leagueId := league.ID

	collection, err := app.FindCollectionByNameOrId(SportMonksLeaguesCollectionName)
	if err != nil {
		return fmt.Errorf("app.FindCollectionByNameOrId in UpsertSportMonksLeagueByLeagueId (collectionName: %q): %w", SportMonksLeaguesCollectionName, err)
	}

	record, err := app.FindFirstRecordByData(collection, "sportmonks_leagueId", leagueId)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return fmt.Errorf("app.FindFirstRecordByData error in UpsertSportMonksLeagueByLeagueId (leagueId: %d): %w", leagueId, err)
		}
		record = pbCore.NewRecord(collection)
	}
	leagueRecordProxy := ConvertUnproxiedRecordToSportMonksLeagueRecordProxy(record)

	leagueRecordProxy.SetLeagueId(leagueId)
	leagueRecordProxy.SetLeagueName(league.Name)
	leagueRecordProxy.SetLeagueImageUrl(league.ImagePath)

	if err := app.Save(&leagueRecordProxy); err != nil {
		return fmt.Errorf("app.Save: %w", err)
	}
	return nil
}