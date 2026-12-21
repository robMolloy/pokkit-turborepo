package SportMonksApi

import (
	"encoding/json"
	"fmt"
)

type StandingsResponse struct {
	Data []Standing `json:"data"`
}

type Standing struct {
	ID             int     `json:"id"`
	ParticipantID  int     `json:"participant_id"`
	SportID        int     `json:"sport_id"`
	LeagueID       int     `json:"league_id"`
	SeasonID       int     `json:"season_id"`
	StageID        int     `json:"stage_id"`
	GroupID        *int    `json:"group_id"`
	RoundID        *int    `json:"round_id"`
	StandingRuleID int     `json:"standing_rule_id"`
	Position       int     `json:"position"`
	Result         string  `json:"result"`
	Points         int     `json:"points"`
}

func ConvertJsonToStandingsResponse(jsonStr string) (*StandingsResponse, error) {
	var result *StandingsResponse
	err := json.Unmarshal([]byte(jsonStr), &result)
	if err != nil {
		return nil, fmt.Errorf("error json.Unmarshal in ConvertJsonToStandingsResponse: %w", err)
	}
	return result, nil
}