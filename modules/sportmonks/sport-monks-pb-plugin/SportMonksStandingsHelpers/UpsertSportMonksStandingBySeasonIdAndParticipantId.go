package SportMonksStandingsHelpers

import (
	"fmt"
	"strconv"

	"ganigeorgiev.com/pocketbase/dbx"
	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func UpsertSportMonksStandingBySeasonIdAndParticipantId(app pbCore.App, standing SportMonksApi.Standing) error {
	seasonId := strconv.Itoa(standing.SeasonID)
	participantId := strconv.Itoa(standing.ParticipantID)

	collection, err := app.FindCollectionByNameOrId(SportMonksStandingsCollectionName)
	if err != nil {
		return fmt.Errorf("app.FindCollectionByNameOrId in UpsertSportMonksStandingBySeasonIdAndParticipantId (collectionName: %q): %w", SportMonksStandingsCollectionName, err)
	}

	records, err := app.FindRecordsByFilter(
		SportMonksStandingsCollectionName,
		"season_id = {:seasonId} && participant_id = {:participantId}",
		"",
		1,
		0,
		dbx.Params{"seasonId": seasonId, "participantId": participantId},
	)
	if err != nil {
		return fmt.Errorf("app.FindRecordsByFilter error in UpsertSportMonksStandingBySeasonIdAndParticipantId (seasonId: %q, participantId: %q): %w", seasonId, participantId, err)
	}

	var record *pbCore.Record
	if len(records) == 0 {
		record = pbCore.NewRecord(collection)
	} else {
		record = records[0]
	}

	standingRecordProxy := ConvertUnproxiedRecordToSportMonksStandingRecordProxy(record)

	standingRecordProxy.SetLeagueId(strconv.Itoa(standing.LeagueID))
	standingRecordProxy.SetSeasonId(seasonId)
	standingRecordProxy.SetParticipantId(participantId)
	standingRecordProxy.SetPosition(standing.Position)
	standingRecordProxy.SetPoints(standing.Points)

	if err := app.Save(&standingRecordProxy); err != nil {
		return fmt.Errorf("app.Save: %w", err)
	}
	return nil
}