package SportMonksApi

import (
	"encoding/json"
	"fmt"
)

type LeaguesResponse struct {
	Data []League `json:"data"`
}
type League struct {
	Active       bool   `json:"active"`
	Category     int    `json:"category"`
	CountryID    int    `json:"country_id"`
	HasJerseys   bool   `json:"has_jerseys"`
	ID           int    `json:"id"`
	ImagePath    string `json:"image_path"`
	LastPlayedAt string `json:"last_played_at"`
	Name         string `json:"name"`
	ShortCode    string `json:"short_code"`
	SportID      int    `json:"sport_id"`
	SubType      string `json:"sub_type"`
	Type         string `json:"type"`
}

func ConvertJsonToLeaguesResponse(jsonStr string) (*LeaguesResponse, error) {
	var result *LeaguesResponse
	err := json.Unmarshal([]byte(jsonStr), &result)
	if err != nil {
		return nil, fmt.Errorf("error json.Unmarshal in ConvertJsonToLeaguesResponse: %w", err)
	}
	return result, nil
}
