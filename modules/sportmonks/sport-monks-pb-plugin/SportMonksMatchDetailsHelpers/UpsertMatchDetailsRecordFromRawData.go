package SportMonksMatchDetailsHelpers

import (
	"database/sql"
	"errors"
	"fmt"
	"strconv"

	"ganigeorgiev.com/pocketbase/dbx"
	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func UpsertMatchDetailsRecordFromRawData(app pbCore.App, rawData string) error {
	matchDetailsResponse, err := SportMonksApi.ConvertJsonToMatchDetailsResponse(rawData)
	if err != nil {
		return fmt.Errorf("ConvertJsonToMatchDetailsResponse error in UpsertMatchDetailsRecordFromRawData: %w", err)
	}

	scoreString, err := SportMonksApi.GetFinalScoreFromScores(matchDetailsResponse.Data.Scores)
	if err != nil {
		return fmt.Errorf("GetFinalScoreFromScores error in UpsertMatchDetailsRecordFromRawData: %w", err)
	}

	detail := matchDetailsResponse.Data
	fixtureId := strconv.Itoa(detail.ID)

	var matchDetailsRecordProxy *SportMonksMatchDetailsRecordProxy

	existingRecord, err := app.FindFirstRecordByFilter(
		SportMonksMatchDetailsCollectionName,
		"fixture_id = {:fixtureId}",
		dbx.Params{"fixtureId": fixtureId},
	)
	if err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return fmt.Errorf("FindFirstRecordByFilter error in UpsertMatchDetailsRecordFromRawData: %w", err)
		}
		matchDetailsRecordProxy, err = CreateSportMonksMatchDetailsRecordProxy(app)
		if err != nil {
			return fmt.Errorf("CreateSportMonksMatchDetailsRecordProxy error in UpsertMatchDetailsRecordFromRawData: %w", err)
		}
	} else {
		proxy := ConvertUnproxiedRecordToSportMonksMatchDetailsRecordProxy(existingRecord)
		matchDetailsRecordProxy = &proxy
	}

	matchDetailsRecordProxy.SetLeagueId(strconv.Itoa(detail.LeagueID))
	matchDetailsRecordProxy.SetSeasonId(strconv.Itoa(detail.SeasonID))
	matchDetailsRecordProxy.SetFixtureId(fixtureId)
	matchDetailsRecordProxy.SetScore(scoreString)

	if err := app.Save(matchDetailsRecordProxy); err != nil {
		return fmt.Errorf("save error in UpsertMatchDetailsRecordFromRawData: %w", err)
	}

	return nil
}