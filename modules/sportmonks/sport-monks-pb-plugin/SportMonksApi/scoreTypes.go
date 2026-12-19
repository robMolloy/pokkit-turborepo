package SportMonksApi

import (
	"fmt"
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

func GetCurrentHomeTeamScoreFromScores(scores []Score) (*Score, error) {
	for i := range scores {
		score := &scores[i]
		if score.Description != "CURRENT" {
			continue
		}
		if score.Score.Participant == "home" {
			return score, nil
		}
	}

	return nil, fmt.Errorf("unable to find current home team score from scores: %v", scores)
}

func GetCurrentAwayTeamScoreFromScores(scores []Score) (*Score, error) {
	for i := range scores {
		score := &scores[i]
		if score.Description != "CURRENT" {
			continue
		}
		if score.Score.Participant == "away" {
			return score, nil
		}
	}

	return nil, fmt.Errorf("unable to find current away team score from scores: %v", scores)
}

func GetFinalScoreFromScores(scores []Score) (string, error) {
	homeScore, err := GetCurrentHomeTeamScoreFromScores(scores)
	if err != nil {
		return "", err
	}

	awayScore, err := GetCurrentAwayTeamScoreFromScores(scores)
	if err != nil {
		return "", err
	}

	return fmt.Sprintf("%d - %d", homeScore.Score.Goals, awayScore.Score.Goals), nil
}