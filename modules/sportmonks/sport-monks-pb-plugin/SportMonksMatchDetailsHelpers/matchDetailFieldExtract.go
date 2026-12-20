package SportMonksMatchDetailsHelpers

import (
	"strconv"

	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func matchDetailHomeAwayTeamIDs(participants []SportMonksApi.Participant) (homeTeamID, awayTeamID string) {
	for _, participant := range participants {
		switch participant.Meta.Location {
		case "home":
			homeTeamID = strconv.Itoa(participant.ID)
		case "away":
			awayTeamID = strconv.Itoa(participant.ID)
		}
	}
	return homeTeamID, awayTeamID
}

func matchDetailCurrentScores(scores []SportMonksApi.Score) (homeScore, awayScore int) {
	for _, score := range scores {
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
	return homeScore, awayScore
}