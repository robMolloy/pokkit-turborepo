package SportMonksApi

import (
	"encoding/json"
	"fmt"
)

type SeasonsResponse struct {
	Data []Season `json:"data"`
}

type Season struct {
	ID                      int    `json:"id"`
	SportID                 int    `json:"sport_id"`
	LeagueID                int    `json:"league_id"`
	TieBreakerRuleID        int    `json:"tie_breaker_rule_id"`
	Name                    string `json:"name"`
	Finished                bool   `json:"finished"`
	Pending                 bool   `json:"pending"`
	IsCurrent               bool   `json:"is_current"`
	GamesInCurrentWeek      bool   `json:"games_in_current_week"`
	StartingAt              string `json:"starting_at"`
	EndingAt                string `json:"ending_at"`
	StandingsRecalculatedAt string `json:"standings_recalculated_at"`
}

func ConvertJsonToSeasonsResponse(jsonStr string) (*SeasonsResponse, error) {
	var result *SeasonsResponse
	err := json.Unmarshal([]byte(jsonStr), &result)
	if err != nil {
		return nil, fmt.Errorf("error json.Unmarshal in ConvertJsonToSeasonsResponse: %w", err)
	}
	return result, nil
}
