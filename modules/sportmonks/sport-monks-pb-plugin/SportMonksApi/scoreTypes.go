package SportMonksApi

import (
	"fmt"
	"strconv"
)

type Score struct {
	ID            int64       `json:"id"`
	FixtureID     int64       `json:"fixture_id"`
	TypeID        int         `json:"type_id"`
	ParticipantID int64       `json:"participant_id"`
	Description   string      `json:"description"`
	Score         ScoreDetail `json:"score"`
}

type ScoreDetail struct {
	Goals       int    `json:"goals"`
	Participant string `json:"participant"` // "home" or "away"
}

func GetFinalScoreFromScores(scores []Score) (string, error) {
	var current struct {
		Home *Score
		Away *Score
	}

	for i := range scores {

		score := &scores[i]
		if score.Description != "CURRENT" {
			continue
		}
		if score.Score.Participant == "home" {
			current.Home = score
		}
		if score.Score.Participant == "away" {
			current.Away = score
		}
	}

	if current.Home == nil || current.Away == nil {
		return "", fmt.Errorf("Unable to create a score string from the scores with this object: %v", scores)
	}

	return fmt.Sprintf("%d - %d", current.Home.Score.Goals, current.Away.Score.Goals), nil
}

func GetHomeAndAwayTeamIdsFromScores(scores []Score) (homeTeamId string, awayTeamId string, err error) {
	for i := range scores {
		score := &scores[i]
		if score.Description != "CURRENT" {
			continue
		}
		switch score.Score.Participant {
		case "home":
			homeTeamId = strconv.FormatInt(score.ParticipantID, 10)
		case "away":
			awayTeamId = strconv.FormatInt(score.ParticipantID, 10)
		}
	}

	if homeTeamId == "" || awayTeamId == "" {
		return "", "", fmt.Errorf("unable to resolve home and away team ids from scores: %v", scores)
	}

	return homeTeamId, awayTeamId, nil
}
