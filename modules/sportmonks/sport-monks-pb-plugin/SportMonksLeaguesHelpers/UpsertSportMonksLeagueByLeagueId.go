package SportMonksLeaguesHelpers

import (
	"database/sql"
	"errors"
	"fmt"
	"strconv"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func UpsertSportMonksLeagueByLeagueId(app pbCore.App, league SportMonksApi.League) error {
	leagueId := strconv.Itoa(league.ID)

	collection, err := app.FindCollectionByNameOrId(SportMonksLeaguesCollectionName)
	if err != nil {
		return fmt.Errorf("app.FindCollectionByNameOrId in UpsertSportMonksLeagueByLeagueId (collectionName: %q): %w", SportMonksLeaguesCollectionName, err)
	}

	record, err := app.FindFirstRecordByData(collection, "leagueId", leagueId)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return fmt.Errorf("app.FindFirstRecordByData error in UpsertSportMonksLeagueByLeagueId (leagueId: %q): %w", leagueId, err)
		}
		record = pbCore.NewRecord(collection)
	}
	leagueRecordProxy := ConvertUnproxiedRecordToSportMonksLeagueRecordProxy(record)

	leagueRecordProxy.SetLeagueId(leagueId)
	leagueRecordProxy.SetLeagueName(league.Name)
	leagueRecordProxy.SetLeagueImageUrl(league.ImagePath)

<<<<<<< HEAD
	if err := app.Save(leagueRecordProxy); err != nil {
=======
	if err := app.Save(&leagueRecordProxy); err != nil {
>>>>>>> origin/main
		return fmt.Errorf("app.Save: %w", err)
	}
	return nil
}