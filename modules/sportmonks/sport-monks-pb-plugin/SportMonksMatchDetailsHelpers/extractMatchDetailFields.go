package SportMonksMatchDetailsHelpers

import (
	"strconv"

	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func extractMatchDetailFields(detail SportMonksApi.MatchDetail) (homeTeamId, awayTeamId string, homeScore, awayScore int) {
	for _, participant := range detail.Participants {
		switch participant.Meta.Location {
		case "home":
			homeTeamId = strconv.Itoa(participant.ID)
		case "away":
			awayTeamId = strconv.Itoa(participant.ID)
		}
	}

	for _, score := range detail.Scores {
		if score.Description != "CURRENT" {
			continue
		}
		switch score.Score.Participant {
		case "home":
			homeScore = score.Score.Goals
		case "away":
			awayScore = score.Score.Goals
		}
	}

	return homeTeamId, awayTeamId, homeScore, awayScore
}