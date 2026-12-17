package SportMonksApi

import (
	"encoding/json"
	"fmt"
)

type FixturesResponse struct {
	Data []Fixture `json:"data"`
}

type Fixture struct {
	ID                  int    `json:"id"`
	SportID             int    `json:"sport_id"`
	LeagueID            int    `json:"league_id"`
	SeasonID            int    `json:"season_id"`
	StageID             int    `json:"stage_id"`
	GroupID             int    `json:"group_id"`
	AggregateID         int    `json:"aggregate_id"`
	RoundID             int    `json:"round_id"`
	StateID             int    `json:"state_id"`
	VenueID             int    `json:"venue_id"`
	Name                string `json:"name"`
	StartingAt          string `json:"starting_at"`
	StartingAtTimestamp int64  `json:"starting_at_timestamp"`
	ResultInfo          string `json:"result_info"`
	Leg                 string `json:"leg"`
	Details             string `json:"details"`
	Length              int    `json:"length"`
	Placeholder         bool   `json:"placeholder"`
	HasOdds             bool   `json:"has_odds"`
	HasPremiumOdds      bool   `json:"has_premium_odds"`
}

func ConvertJsonToFixturesResponse(jsonStr string) (*FixturesResponse, error) {
	var result *FixturesResponse
	err := json.Unmarshal([]byte(jsonStr), &result)
	if err != nil {
		return nil, fmt.Errorf("error json.Unmarshal in ConvertJsonToFixturesResponse: %w", err)
	}
	return result, nil
}
