package SportMonksStandingsHelpers

import (
	"fmt"

	"ganigeorgiev.com/pocketbase/dbx"
	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func UpsertSportMonksStandingBySeasonIdAndParticipantId(app pbCore.App, standing SportMonksApi.Standing) error {
	seasonId := standing.SeasonID
	participantId := standing.ParticipantID

	collection, err := app.FindCollectionByNameOrId(SportMonksStandingsCollectionName)
	if err != nil {
		return fmt.Errorf("app.FindCollectionByNameOrId in UpsertSportMonksStandingBySeasonIdAndParticipantId (collectionName: %q): %w", SportMonksStandingsCollectionName, err)
	}

	records, err := app.FindRecordsByFilter(
		SportMonksStandingsCollectionName,
		"sportmonks_season_id = {:seasonId} && sportmonks_participant_id = {:participantId}",
		"",
		1,
		0,
		dbx.Params{"seasonId": seasonId, "participantId": participantId},
	)
	if err != nil {
		return fmt.Errorf("app.FindRecordsByFilter error in UpsertSportMonksStandingBySeasonIdAndParticipantId (seasonId: %d, participantId: %d): %w", seasonId, participantId, err)
	}

	var record *pbCore.Record
	if len(records) == 0 {
		record = pbCore.NewRecord(collection)
	} else {
		record = records[0]
	}

	standingRecordProxy := ConvertUnproxiedRecordToSportMonksStandingRecordProxy(record)

	standingRecordProxy.SetLeagueId(standing.LeagueID)
	standingRecordProxy.SetSeasonId(seasonId)
	standingRecordProxy.SetParticipantId(participantId)
	standingRecordProxy.SetPosition(standing.Position)
	standingRecordProxy.SetPoints(standing.Points)

	if err := app.Save(&standingRecordProxy); err != nil {
		return fmt.Errorf("app.Save: %w", err)
	}
	return nil
}