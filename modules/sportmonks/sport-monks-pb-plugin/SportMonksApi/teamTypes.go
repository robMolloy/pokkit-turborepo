package SportMonksApi

import (
	"encoding/json"
	"fmt"
)

type TeamsBySeasonResponse struct {
	Data []Team `json:"data"`
}

type Team struct {
	ID           int    `json:"id"`
	SportID      int    `json:"sport_id"`
	CountryID    int    `json:"country_id"`
	VenueID      int    `json:"venue_id"`
	Gender       string `json:"gender"`
	Name         string `json:"name"`
	ShortCode    string `json:"short_code"`
	ImagePath    string `json:"image_path"`
	Founded      int    `json:"founded"`
	Type         string `json:"type"`
	Placeholder  bool   `json:"placeholder"`
	LastPlayedAt string `json:"last_played_at"`
}

func ConvertJsonToTeamsBySeasonResponse(jsonStr string) (*TeamsBySeasonResponse, error) {
	var result *TeamsBySeasonResponse
	err := json.Unmarshal([]byte(jsonStr), &result)
	if err != nil {
		return nil, fmt.Errorf("error json.Unmarshal in ConvertJsonToTeamsBySeasonResponse: %w", err)
	}
	return result, nil
}