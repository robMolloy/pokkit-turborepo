package SportMonksApi

import (
	"encoding/json"
	"fmt"
)

type MatchDetailsResponse struct {
	Data MatchDetail `json:"data"`
}

type MatchDetailsByDateRangeResponse struct {
	Data []MatchDetail `json:"data"`
}

type MatchDetail struct {
	ID                  int           `json:"id"`
	Lineups             []Lineup      `json:"lineups"`
	Scores              []Score       `json:"scores"`
	Participants        []Participant `json:"participants"`
	Periods             []Period      `json:"periods"`
	CurrentPeriod       Period        `json:"current_period"`
	Events              []Event       `json:"events"`
	SportID             int           `json:"sport_id"`
	LeagueID            int           `json:"league_id"`
	SeasonID            int           `json:"season_id"`
	StageID             int           `json:"stage_id"`
	GroupID             int           `json:"group_id"`
	AggregateID         int           `json:"aggregate_id"`
	RoundID             int           `json:"round_id"`
	StateID             int           `json:"state_id"`
	VenueID             int           `json:"venue_id"`
	Name                string        `json:"name"`
	StartingAt          string        `json:"starting_at"`
	StartingAtTimestamp int64         `json:"starting_at_timestamp"`
	ResultInfo          string        `json:"result_info"`
	Leg                 string        `json:"leg"`
	Details             string        `json:"details"`
	Length              int           `json:"length"`
	Placeholder         bool          `json:"placeholder"`
	HasOdds             bool          `json:"has_odds"`
	HasPremiumOdds      bool          `json:"has_premium_odds"`
}

func ConvertJsonToMatchDetailsResponse(jsonStr string) (*MatchDetailsResponse, error) {
	var result *MatchDetailsResponse
	err := json.Unmarshal([]byte(jsonStr), &result)
	if err != nil {
		return nil, fmt.Errorf("error json.Unmarshal in ConvertJsonToMatchDetailsResponse: %w", err)
	}
	return result, nil
}

func ConvertJsonToMatchDetailsByDateRangeResponse(jsonStr string) (*MatchDetailsByDateRangeResponse, error) {
	var result *MatchDetailsByDateRangeResponse
	err := json.Unmarshal([]byte(jsonStr), &result)
	if err != nil {
		return nil, fmt.Errorf("error json.Unmarshal in ConvertJsonToMatchDetailsByDateRangeResponse: %w", err)
	}
	return result, nil
}

const MatchDetailsIncludes = "scores;lineups;participants;events;currentPeriod;periods"
